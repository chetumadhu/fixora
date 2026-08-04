"""
Fixora AI Troubleshooting Engine
--------------------------------
Rule-based decision-tree engine for the MVP. Each problem is modeled as a
directed tree of questions. Every answer either leads to the next question
or to a terminal OUTCOME (resolved DIY suggestion, or "book a technician").

Design goal: this module exposes a single stable interface —
    get_first_question(problem_key)
    get_next_step(problem_key, trail)
so that later this rule engine can be swapped for an LLM-backed engine
(e.g. calling the Anthropic API with the same trail as conversation
context) without changing any router/API code.

`trail` is a list of {"question_id": ..., "answer": ...} dicts collected
so far in the session.
"""

from typing import Optional, List, Dict, Any

# ---------------------------------------------------------------------------
# Tree format:
# {
#   "problem_key": {
#       "category_slug": "electrician",
#       "tree": {
#           "q1": {
#               "text": "...",
#               "options": {
#                   "Option A": "q2" | OUTCOME_DICT,
#                   "Option B": "q3" | OUTCOME_DICT,
#               }
#           },
#           ...
#       },
#       "start": "q1"
#   }
# }
#
# An OUTCOME_DICT looks like:
# {
#   "outcome": True,
#   "resolved": bool,
#   "cause": str,
#   "diy_suggestion": str,
#   "difficulty": "Easy" | "Moderate" | "Hard" | "Professional Required",
#   "price_min": float,
#   "price_max": float,
# }
# ---------------------------------------------------------------------------

TREES: Dict[str, Dict[str, Any]] = {
    "fan_not_working": {
        "category_slug": "electrician",
        "start": "q1",
        "tree": {
            "q1": {
                "text": "Does the fan make any sound or show any sign of power (light/regulator glow)?",
                "options": {
                    "No sign of power at all": "q2",
                    "Makes a humming sound but doesn't spin": {
                        "outcome": True, "resolved": False,
                        "cause": "Likely a seized motor bearing or a faulty capacitor.",
                        "diy_suggestion": "Turn off power. Do not attempt to open the motor casing yourself — this needs a technician.",
                        "difficulty": "Professional Required",
                        "price_min": 200, "price_max": 600,
                    },
                    "Spins but very slowly": {
                        "outcome": True, "resolved": True,
                        "cause": "Worn-out or faulty capacitor reducing motor speed.",
                        "diy_suggestion": "This is very likely a capacitor issue. It's a low-cost, quick fix — a technician can usually replace it in under 15 minutes.",
                        "difficulty": "Easy",
                        "price_min": 100, "price_max": 300,
                    },
                },
            },
            "q2": {
                "text": "Have you checked other switches/appliances in the same room — do they work?",
                "options": {
                    "Other switches also don't work": {
                        "outcome": True, "resolved": False,
                        "cause": "Possible tripped MCB/fuse or wiring fault at the switchboard.",
                        "diy_suggestion": "Check your electrical panel — if the MCB for that room has tripped, switch it back on. If it trips again immediately, do not keep resetting it; this indicates a short circuit and needs a professional.",
                        "difficulty": "Moderate",
                        "price_min": 150, "price_max": 500,
                    },
                    "Only the fan doesn't work": {
                        "outcome": True, "resolved": False,
                        "cause": "Likely a faulty fan switch, regulator, or internal wiring connection.",
                        "diy_suggestion": "Avoid opening the switchboard yourself. This needs a quick inspection by an electrician.",
                        "difficulty": "Moderate",
                        "price_min": 150, "price_max": 400,
                    },
                },
            },
        },
    },
    "water_leakage": {
        "category_slug": "plumber",
        "start": "q1",
        "tree": {
            "q1": {
                "text": "Where is the leak coming from?",
                "options": {
                    "Under the sink / from a pipe joint": "q2",
                    "From the ceiling or a wall": {
                        "outcome": True, "resolved": False,
                        "cause": "Likely a hidden pipe leak or seepage from the floor above.",
                        "diy_suggestion": "This can cause structural damage if ignored. Please book a plumber promptly; avoid DIY fixes on wall/ceiling leaks.",
                        "difficulty": "Professional Required",
                        "price_min": 400, "price_max": 1500,
                    },
                    "From a tap or faucet": {
                        "outcome": True, "resolved": True,
                        "cause": "Worn-out rubber washer inside the tap is a very common cause.",
                        "diy_suggestion": "Try tightening the tap handle gently first. If dripping continues, the washer likely needs replacement — an inexpensive, quick fix.",
                        "difficulty": "Easy",
                        "price_min": 80, "price_max": 250,
                    },
                },
            },
            "q2": {
                "text": "Is the leak continuous, or only when water is running?",
                "options": {
                    "Only when water is running": {
                        "outcome": True, "resolved": True,
                        "cause": "Loose pipe joint or worn seal at the connector.",
                        "diy_suggestion": "Try hand-tightening the visible joint nut. If leaking continues, book a plumber for a proper seal/tape job.",
                        "difficulty": "Easy",
                        "price_min": 100, "price_max": 300,
                    },
                    "Continuous, even when tap is off": {
                        "outcome": True, "resolved": False,
                        "cause": "Likely a cracked pipe or supply line failure.",
                        "diy_suggestion": "Turn off the main water valve to prevent damage, then book a plumber as soon as possible.",
                        "difficulty": "Professional Required",
                        "price_min": 300, "price_max": 900,
                    },
                },
            },
        },
    },
    "ac_not_cooling": {
        "category_slug": "ac_repair",
        "start": "q1",
        "tree": {
            "q1": {
                "text": "When did you last get the AC serviced / filters cleaned?",
                "options": {
                    "More than 6 months ago": {
                        "outcome": True, "resolved": True,
                        "cause": "Dirty air filters or dusty condenser coils are the most common cause of reduced cooling.",
                        "diy_suggestion": "Try removing and rinsing the air filter (usually behind the front panel) with water, dry it fully, and reinsert. This alone often restores cooling.",
                        "difficulty": "Easy",
                        "price_min": 0, "price_max": 0,
                    },
                    "Serviced recently, still not cooling": "q2",
                },
            },
            "q2": {
                "text": "Do you hear the outdoor unit running, and is there any ice/frost on the indoor unit pipes?",
                "options": {
                    "Ice/frost visible on pipes": {
                        "outcome": True, "resolved": False,
                        "cause": "Likely low refrigerant (gas) level causing coil freezing.",
                        "diy_suggestion": "Turn off the AC and let the ice melt fully (a few hours) before running it again. This needs a technician to check gas levels — do not keep running it iced up.",
                        "difficulty": "Professional Required",
                        "price_min": 500, "price_max": 2500,
                    },
                    "Outdoor unit isn't running at all": {
                        "outcome": True, "resolved": False,
                        "cause": "Possible compressor, capacitor, or power supply fault in the outdoor unit.",
                        "diy_suggestion": "This requires diagnostic tools and should be inspected by a certified AC technician.",
                        "difficulty": "Professional Required",
                        "price_min": 400, "price_max": 3000,
                    },
                },
            },
        },
    },
    "switch_sparking": {
        "category_slug": "electrician",
        "start": "q1",
        "tree": {
            "q1": {
                "text": "Is the sparking happening every time you use that switch?",
                "options": {
                    "Yes, every time": {
                        "outcome": True, "resolved": False,
                        "cause": "Loose internal wiring or a worn-out switch mechanism — this is a fire safety risk.",
                        "diy_suggestion": "Please switch off the main power to that circuit immediately and avoid using that switch. This is a safety issue and needs an electrician urgently — do not attempt a DIY fix.",
                        "difficulty": "Professional Required",
                        "price_min": 150, "price_max": 500,
                    },
                    "Happened only once/rarely": {
                        "outcome": True, "resolved": False,
                        "cause": "Could still indicate a developing wiring fault even if intermittent.",
                        "diy_suggestion": "Even occasional sparking is a warning sign. We still recommend a quick inspection by an electrician to rule out a fire hazard.",
                        "difficulty": "Moderate",
                        "price_min": 150, "price_max": 400,
                    },
                },
            },
        },
    },
    "washing_machine_noise": {
        "category_slug": "washing_machine_repair",
        "start": "q1",
        "tree": {
            "q1": {
                "text": "Is the noise happening during spin cycle, or throughout the whole wash?",
                "options": {
                    "Only during spin cycle": "q2",
                    "Throughout the wash": {
                        "outcome": True, "resolved": False,
                        "cause": "Possible motor, belt, or bearing issue.",
                        "diy_suggestion": "This typically needs a technician to open the unit and inspect the drum bearings/motor mounts.",
                        "difficulty": "Professional Required",
                        "price_min": 300, "price_max": 1200,
                    },
                },
            },
            "q2": {
                "text": "Have you checked if the machine is level/balanced on the floor, and load isn't overloaded?",
                "options": {
                    "Not checked yet": {
                        "outcome": True, "resolved": True,
                        "cause": "An unbalanced machine or an uneven/overloaded drum is the most common cause of spin-cycle noise.",
                        "diy_suggestion": "Check that all four feet are firmly on the ground and adjust the leveling feet if needed. Also avoid overloading the drum. Try a test spin cycle after adjusting.",
                        "difficulty": "Easy",
                        "price_min": 0, "price_max": 0,
                    },
                    "Already checked, still noisy": {
                        "outcome": True, "resolved": False,
                        "cause": "Likely worn-out drum bearings or a damaged suspension spring.",
                        "diy_suggestion": "This requires opening the machine body and needs a trained technician.",
                        "difficulty": "Professional Required",
                        "price_min": 300, "price_max": 1200,
                    },
                },
            },
        },
    },
    "refrigerator_not_cooling": {
        "category_slug": "refrigerator_repair",
        "start": "q1",
        "tree": {
            "q1": {
                "text": "Is the interior light turning on when you open the door?",
                "options": {
                    "No light, nothing turns on": {
                        "outcome": True, "resolved": True,
                        "cause": "Possible power supply issue — could be the socket, plug, or a tripped breaker.",
                        "diy_suggestion": "Check the power socket with another appliance, and check if the fuse/MCB for that circuit has tripped. If power is confirmed fine and the fridge still doesn't turn on, book a technician.",
                        "difficulty": "Easy",
                        "price_min": 0, "price_max": 0,
                    },
                    "Light is on, but not cooling": "q2",
                },
            },
            "q2": {
                "text": "Is there excess frost build-up in the freezer section?",
                "options": {
                    "Yes, heavy frost/ice build-up": {
                        "outcome": True, "resolved": True,
                        "cause": "Frost build-up blocking airflow is a very common, fixable cause.",
                        "diy_suggestion": "Unplug the fridge and let it defrost fully for a few hours (keep a tray to collect water), then plug it back in. This often restores cooling. If not, book a technician.",
                        "difficulty": "Easy",
                        "price_min": 0, "price_max": 0,
                    },
                    "No frost, just warm": {
                        "outcome": True, "resolved": False,
                        "cause": "Possible compressor or gas (refrigerant) issue.",
                        "diy_suggestion": "This needs diagnostic equipment and should be checked by a refrigerator repair technician.",
                        "difficulty": "Professional Required",
                        "price_min": 500, "price_max": 2500,
                    },
                },
            },
        },
    },
}


PROBLEM_LABELS = {
    "fan_not_working": "Fan not working",
    "water_leakage": "Water leakage",
    "ac_not_cooling": "AC not cooling",
    "switch_sparking": "Switch sparking",
    "washing_machine_noise": "Washing machine noise",
    "refrigerator_not_cooling": "Refrigerator not cooling",
}


def list_problems() -> List[Dict[str, str]]:
    return [{"problem_key": k, "label": v} for k, v in PROBLEM_LABELS.items()]


def get_first_question(problem_key: str) -> Dict[str, Any]:
    tree_def = TREES.get(problem_key)
    if not tree_def:
        raise ValueError(f"Unknown problem_key: {problem_key}")
    start_id = tree_def["start"]
    node = tree_def["tree"][start_id]
    return {
        "question_id": start_id,
        "question_text": node["text"],
        "options": list(node["options"].keys()),
    }


def get_next_step(problem_key: str, current_question_id: str, answer: str) -> Dict[str, Any]:
    """
    Given the current question and the user's answer, returns either:
      {"finished": False, "question_id": ..., "question_text": ..., "options": [...]}
    or:
      {"finished": True, "result": {...outcome dict...}}
    """
    tree_def = TREES.get(problem_key)
    if not tree_def:
        raise ValueError(f"Unknown problem_key: {problem_key}")

    node = tree_def["tree"].get(current_question_id)
    if not node:
        raise ValueError(f"Unknown question_id: {current_question_id}")

    next_node = node["options"].get(answer)
    if next_node is None:
        raise ValueError(f"Unknown answer '{answer}' for question '{current_question_id}'")

    if isinstance(next_node, dict) and next_node.get("outcome"):
        return {"finished": True, "result": next_node, "category_slug": tree_def["category_slug"]}

    # next_node is a question id string
    next_question = tree_def["tree"][next_node]
    return {
        "finished": False,
        "question_id": next_node,
        "question_text": next_question["text"],
        "options": list(next_question["options"].keys()),
    }
