import json
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db
from app.auth import get_current_user
from app.ai import troubleshoot_engine as engine

router = APIRouter(prefix="/api/troubleshoot", tags=["AI Troubleshooting"])


@router.get("/problems")
def list_problems():
    return engine.list_problems()


@router.post("/start", response_model=schemas.DiagnosisStepResponse)
def start_diagnosis(payload: schemas.DiagnosisStartRequest, db: Session = Depends(get_db)):
    # Diagnosis is intentionally open to guests as well as logged-in customers,
    # so people can try the AI assistant before creating an account.
    try:
        first_q = engine.get_first_question(payload.problem_key)
    except ValueError:
        raise HTTPException(status_code=400, detail="Unknown problem selected")

    session = models.DiagnosisSession(
        customer_id=None,
        problem_key=payload.problem_key,
        answers=json.dumps([]),
        resolved=False,
    )
    db.add(session)
    db.commit()
    db.refresh(session)

    return schemas.DiagnosisStepResponse(
        session_id=session.id,
        finished=False,
        question_id=first_q["question_id"],
        question_text=first_q["question_text"],
        options=first_q["options"],
    )


@router.post("/answer", response_model=schemas.DiagnosisStepResponse)
def answer_diagnosis(payload: schemas.DiagnosisAnswerRequest, db: Session = Depends(get_db)):
    session = db.query(models.DiagnosisSession).filter(models.DiagnosisSession.id == payload.session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Diagnosis session not found")

    try:
        step = engine.get_next_step(session.problem_key, payload.question_id, payload.answer)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    trail = json.loads(session.answers or "[]")
    trail.append({"question_id": payload.question_id, "answer": payload.answer})
    session.answers = json.dumps(trail)

    if step["finished"]:
        result = step["result"]
        session.resolved = result["resolved"]
        session.difficulty = result["difficulty"]
        session.estimated_price_min = result["price_min"]
        session.estimated_price_max = result["price_max"]

        category = db.query(models.ServiceCategory).filter(
            models.ServiceCategory.name.ilike(f"%{step['category_slug'].replace('_', ' ')}%")
        ).first()
        if category:
            session.suggested_category_id = category.id

        db.commit()

        return schemas.DiagnosisStepResponse(
            session_id=session.id,
            finished=True,
            result={
                "resolved": result["resolved"],
                "cause": result["cause"],
                "diy_suggestion": result["diy_suggestion"],
                "difficulty": result["difficulty"],
                "price_min": result["price_min"],
                "price_max": result["price_max"],
                "suggested_category_id": session.suggested_category_id,
            },
        )

    db.commit()
    return schemas.DiagnosisStepResponse(
        session_id=session.id,
        finished=False,
        question_id=step["question_id"],
        question_text=step["question_text"],
        options=step["options"],
    )
