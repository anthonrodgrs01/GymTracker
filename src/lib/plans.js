// Full plan catalog. Each goal offers a choice of named splits; each split is a 5-training-day
// week (padded to 7 with rest days for display). Days map to a split tag so "Add to Splits"
// reuses the existing Splits/tagging system directly. Exercise lines are display strings
// (name + sets x reps + rest/RIR as given) rather than a separate structured schema, so they
// render anywhere exerciseNames already renders without any other code changes.
export const GOALS = [
  { key: 'gain_muscle', label: 'Muscle Gain' },
  { key: 'lose_fat', label: 'Fat Loss' },
  { key: 'gain_weight', label: 'Weight Gain' },
]

const REST_DAY_6 = { day: 'Day 6', label: 'Rest', tag: null, exerciseNames: [] }
const REST_DAY_7 = { day: 'Day 7', label: 'Rest', tag: null, exerciseNames: [] }

export const GOAL_PLANS = {
  lose_fat: {
    label: 'Fat Loss',
    nutrition: '~300-500 kcal/day deficit, high protein. 1-2 RIR on compounds to preserve lean mass.',
    splits: [
      {
        id: 'fat_loss_a',
        name: 'Upper/Lower + Metabolic Conditioning (Hybrid)',
        summary: '60-90s rests on accessories · deload every 4-8 weeks (cut volume ~40%).',
        schedule: [
          {
            day: 'Day 1',
            label: 'Upper A (Push/Pull)',
            tag: 'Upper',
            exerciseNames: [
              'Bench Press 3×8-10 (rest 120s, 2 RIR)',
              'Lat Pulldown 3×10-12 (rest 90s)',
              'Incline DB Press 3×10-12 (rest 90s)',
              'Cable Row 3×10-12 (rest 90s)',
              'Lateral Raises 3×15 (rest 60s)',
              'Core: Cable Crunch 3×10-15',
              'Finisher: 10 min incline walk or sled push',
            ],
          },
          {
            day: 'Day 2',
            label: 'Lower A (Quad/Glute)',
            tag: 'Lower',
            exerciseNames: [
              'Back Squat 3×8-10 (rest 150s, 2 RIR)',
              'RDL 3×8-10 (rest 120s)',
              'Walking Lunges 3×10/leg (rest 90s)',
              'Leg Curl 3×12-15 (rest 75s)',
              'Core: Dead Bug or RKC Plank 3×30-45s',
            ],
          },
          {
            day: 'Day 3',
            label: 'Conditioning & Core',
            tag: 'Conditioning',
            exerciseNames: [
              'Intervals 20-25 min (30s bike/rower sprint, 90s easy)',
              'Hanging Knee Raises 3×12',
              'Pallof Press 3×12/side (rest 60s)',
            ],
          },
          {
            day: 'Day 4',
            label: 'Upper B (Shoulders/Arms/Back)',
            tag: 'Upper',
            exerciseNames: [
              'Overhead Press 3×8-10 (rest 120s, 2 RIR)',
              'Pull-Ups/Assisted 3×8-12 (rest 90s)',
              'Chest-Supported Row 3×10-12 (rest 90s)',
              'Superset: Tricep Pushdown + DB Curl 3×12-15 (rest 75s)',
              'Core: Optional Suitcase Carry 2×30m/side',
            ],
          },
          {
            day: 'Day 5',
            label: 'Full-Body Metabolic Circuit',
            tag: 'Full Body',
            exerciseNames: [
              '4 rounds (40s work/20s rest, 90s between): Goblet Squat, Push-Ups, KB Swings, DB Row, Jump Rope/Battle Ropes',
              'Core: Ab Wheel Rollouts 3×8-12',
            ],
          },
          REST_DAY_6,
          REST_DAY_7,
        ],
      },
      {
        id: 'fat_loss_b',
        name: 'Push / Pull / Legs + 2 Cardio/Conditioning Days',
        summary: '60-90s rests on accessories · deload every 4-8 weeks (cut volume ~40%).',
        schedule: [
          {
            day: 'Day 1',
            label: 'Push (Compound + Pump)',
            tag: 'Push',
            exerciseNames: [
              'Incline DB Press 3×8-12 (rest 120s)',
              'Machine Shoulder Press 3×10-12 (rest 90s)',
              'Cable Fly 3×12-15 (rest 60s)',
              'Lateral Raise 4×15-20 (rest 60s)',
              'Tricep Rope Extension 3×12-15 (rest 60s)',
              'Core: Cable Crunch 3×12-15',
            ],
          },
          {
            day: 'Day 2',
            label: 'Cardio / HIIT + Core',
            tag: 'Conditioning',
            exerciseNames: [
              '5 min warm-up',
              '8-10 rounds: 30s on / 30s off',
              'Optional 15 min steady state',
              'Core: Plank 3×45s + Pallof Press 3×10/side',
            ],
          },
          {
            day: 'Day 3',
            label: 'Pull',
            tag: 'Pull',
            exerciseNames: [
              'Lat Pulldown or Pull-Ups 3×8-12 (rest 90-120s)',
              'Barbell/Cable Row 3×8-12 (rest 90-120s)',
              'Face Pulls 3×15 (rest 60s)',
              'Hammer Curls 3×12 (rest 60s)',
              'Core: Hanging Knee Raises 3×10-15',
            ],
          },
          {
            day: 'Day 4',
            label: 'Legs',
            tag: 'Legs',
            exerciseNames: [
              'Leg Press or Squat 3×10-12 (rest 150s)',
              'RDL 3×8-10 (rest 120s)',
              'Leg Extension 3×12-15 (rest 60s)',
              'Leg Curl 3×12-15 (rest 60s)',
              'Calf Raises 3×15-20 (rest 60s)',
              'Core: Reverse Crunch 3×12-15',
            ],
          },
          {
            day: 'Day 5',
            label: 'Metabolic Conditioning',
            tag: 'Conditioning',
            exerciseNames: [
              'DB/Barbell complex or KB swings + brisk incline walk (30 min total)',
              'Core: Mountain Climbers 3×30s',
            ],
          },
          REST_DAY_6,
          REST_DAY_7,
        ],
      },
    ],
  },
  gain_muscle: {
    label: 'Muscle Gain',
    nutrition: '~150-300 kcal/day surplus. 1-2 RIR (0-1 RIR only on final accessory sets for intermediates+).',
    splits: [
      {
        id: 'muscle_a',
        name: 'Upper / Lower / Push / Pull / Legs (ULPPL)',
        summary: '120-180s rests on primary compounds, 60-120s on accessories.',
        schedule: [
          {
            day: 'Day 1',
            label: 'Upper (Strength-Bias)',
            tag: 'Upper',
            exerciseNames: [
              'Barbell Bench 4×6-8 (rest 180s)',
              'Bent-Over Row 4×6-8 (rest 150s)',
              'Incline DB Press 3×8-10 (rest 120s)',
              'Lat Pulldown 3×8-10 (rest 120s)',
              'Lateral Raise 3×12-15 (rest 60s)',
              'Core: Cable Crunch 3×10-15',
            ],
          },
          {
            day: 'Day 2',
            label: 'Lower (Strength-Bias)',
            tag: 'Lower',
            exerciseNames: [
              'Back Squat 4×6-8 (rest 180s)',
              'RDL 3×6-8 (rest 150s)',
              'Leg Press 3×10-12 (rest 120s)',
              'Lying Leg Curl 3×10-12 (rest 90s)',
              'Standing Calf Raise 4×10-15 (rest 75s)',
              'Core: RKC Plank 3×30-45s',
            ],
          },
          {
            day: 'Day 3',
            label: 'Push (Hypertrophy)',
            tag: 'Push',
            exerciseNames: [
              'DB Incline Press 3×8-12 (rest 120s)',
              'Seated DB Shoulder Press 3×8-12 (rest 120s)',
              'Cable Fly 3×12-15 (rest 75s)',
              'Cable Lateral Raise 4×15-20 (rest 60s)',
              'Overhead Tricep Extension 3×10-15 (rest 75s)',
              'Core: Pallof Press 3×12/side',
            ],
          },
          {
            day: 'Day 4',
            label: 'Pull (Hypertrophy)',
            tag: 'Pull',
            exerciseNames: [
              'Chest-Supported Row 3×8-12 (rest 120s)',
              'Weighted/Assisted Pull-Ups 3×8-12 (rest 120s)',
              'Single-Arm Cable Row 3×10-12 (rest 90s)',
              'Rear Delt Fly 3×15 (rest 60s)',
              'EZ-Bar Curl 3×10-12 (rest 75s)',
              'Core: Hanging Knee Raises 3×10-15',
            ],
          },
          {
            day: 'Day 5',
            label: 'Legs (Hypertrophy)',
            tag: 'Legs',
            exerciseNames: [
              'Hack/Smith Squat 3×8-12 (rest 150s)',
              'Hip Thrust or RDL 3×8-12 (rest 120s)',
              'Leg Extension 3×12-15 (rest 75s)',
              'Seated Leg Curl 3×12-15 (rest 75s)',
              'Seated Calf Raise 4×15-20 (rest 75s)',
              'Core: Ab Wheel Rollouts 3×8-12',
            ],
          },
          REST_DAY_6,
          REST_DAY_7,
        ],
      },
      {
        id: 'muscle_b',
        name: '5-Day Body-Part / Priority Split (High Volume)',
        summary: '120-180s rests on primary compounds, 60-120s on accessories.',
        schedule: [
          {
            day: 'Day 1',
            label: 'Chest',
            tag: 'Chest',
            exerciseNames: [
              'Flat Barbell Bench 4×6-8 (rest 180s)',
              'Incline DB Press 3×8-12 (rest 120s)',
              'Dips/Machine Press 3×10-12 (rest 90s)',
              'Cable Crossover 3×12-15 (rest 60s)',
              'Core: Cable Crunch 3×12-15',
            ],
          },
          {
            day: 'Day 2',
            label: 'Back',
            tag: 'Back',
            exerciseNames: [
              'Barbell Row 4×6-8 (rest 150s)',
              'Lat Pulldown 3×8-12 (rest 120s)',
              'Seated Cable Row 3×10-12 (rest 90s)',
              'Shrugs 3×12-15 (rest 75s)',
              "Core: Suitcase Carry 3×30m/side",
            ],
          },
          {
            day: 'Day 3',
            label: 'Legs',
            tag: 'Legs',
            exerciseNames: [
              'Squat 4×6-8 (rest 180s)',
              'RDL 3×8-10 (rest 150s)',
              'Bulgarian Split Squat 3×10/leg (rest 90s)',
              'Leg Curl 3×12-15 (rest 75s)',
              'Calf Raise 4×12-15 (rest 75s)',
              'Core: Dead Bug 3×10/side',
            ],
          },
          {
            day: 'Day 4',
            label: 'Shoulders & Abs',
            tag: 'Shoulders',
            exerciseNames: [
              'Overhead Press 4×6-8 (rest 150s)',
              'Lateral Raises 4×12-15 (rest 60s)',
              'Reverse Pec Deck 3×15 (rest 60s)',
              'Abs: Cable Crunch 3×10-15 + Hanging Leg Raise 3×12-15',
            ],
          },
          {
            day: 'Day 5',
            label: 'Arms & Core',
            tag: 'Arms',
            exerciseNames: [
              'Close-Grip Bench/Skullcrushers 3×8-12 (rest 90s)',
              'Barbell/EZ Curl 3×8-12 (rest 90s)',
              'Rope Pushdown 3×12-15 (rest 60s)',
              'Hammer Curl 3×12-15 (rest 60s)',
              'Core: Pallof Press or Cable Twist 3×10-12/side',
            ],
          },
          REST_DAY_6,
          REST_DAY_7,
        ],
      },
      {
        id: 'muscle_cbum',
        name: 'Chris Bumstead-Inspired Classic Physique',
        gated: true,
        gateNote: 'Inspiration tier — best gated behind 6-12+ months of consistent logging.',
        summary:
          'CBum historically favored rotating multi-day cycles (8-9 day loops, 3-on/1-off) and more flexible 4-5 day layouts post-Olympia. This is a fixed Mon-Fri approximation; strict form, no lower-back rounding on hinge work.',
        schedule: [
          {
            day: 'Day 1',
            label: 'Back & Rear Delts',
            tag: 'Back',
            exerciseNames: [
              'Lat Pulldown/Row 3-4×8-12 (rest 120s)',
              'Chest-Supported Row 3×8-12 (rest 120s)',
              'Straight-Arm Pulldown 3×12-15 (rest 75s)',
              'Reverse Pec Deck 3-4×12-15 (rest 60s)',
              'Intensity: optional last-set drop/rest-pause',
            ],
          },
          {
            day: 'Day 2',
            label: 'Chest & Biceps',
            tag: 'Chest',
            exerciseNames: [
              'Incline DB/Smith Press 3-4×8-12 (rest 120-150s)',
              'Machine/Flat Press 3×8-12 (rest 120s)',
              'Cable Fly 3×12-15 (rest 60-75s)',
              'EZ/Preacher Curl + Hammer Curl 3×10-15 (rest 75s)',
              'Core: Cable Crunch 3×10-15',
            ],
          },
          {
            day: 'Day 3',
            label: 'Hamstrings & Glutes',
            tag: 'Legs',
            exerciseNames: [
              'Lying/Seated Leg Curl 3×10-15 (rest 90s)',
              'RDL or Stiff-Leg Deadlift 3-4×8-12 (rest 150s)',
              'Standing Leg Curl or Kickback 3×12-15 (rest 75s)',
              'Form: strict, no lower-back rounding',
            ],
          },
          {
            day: 'Day 4',
            label: 'Shoulders & Triceps',
            tag: 'Shoulders',
            exerciseNames: [
              'Machine/DB Shoulder Press 3×8-12 (rest 120s)',
              'Lateral Raise (DB/Cable) 4×12-20 (rest 60s)',
              'Overhead Extension + Pushdown 3×10-15 (rest 75s)',
              'Core: Hanging Leg Raise 3×10-15',
            ],
          },
          {
            day: 'Day 5',
            label: 'Quads & Calves',
            tag: 'Legs',
            exerciseNames: [
              'Leg Extension primer 2×15-20 (rest 60s)',
              'Hack/Smith Squat 3-4×8-12 (rest 180s)',
              'Leg Press 3×10-15 (rest 120s)',
              'Walking Lunges 3×10-12/leg (rest 90s)',
              'Calf Raise 4×12-20 (rest 75s)',
              'Core: Stomach Vacuums 3×15-20s',
            ],
          },
          REST_DAY_6,
          REST_DAY_7,
        ],
      },
    ],
  },
  gain_weight: {
    label: 'Weight Gain',
    nutrition: '~300-500 kcal/day surplus (energy-dense carbs/fats + protein). No mandatory HIIT. Keep ab volume light (1-2 finishers/week) — ab visibility will soften in a surplus.',
    splits: [
      {
        id: 'weight_a',
        name: 'Strength + Size (Powerbuilding)',
        summary: '150-240s rests on compounds.',
        schedule: [
          {
            day: 'Day 1',
            label: 'Upper Strength',
            tag: 'Upper',
            exerciseNames: [
              'Barbell Bench 4×5-6 (rest 180-240s)',
              'Barbell Row 4×5-6 (rest 180s)',
              'Overhead Press 3×6-8 (rest 150s)',
              'Weighted/Assisted Chin-Ups 3×6-8 (rest 120s)',
              'Core: Cable Crunch 2-3×10-12',
            ],
          },
          {
            day: 'Day 2',
            label: 'Lower Strength',
            tag: 'Lower',
            exerciseNames: [
              'Back Squat 4×5-6 (rest 210-240s)',
              'Trap Bar/Conventional Deadlift or RDL 3×5-6 (rest 210s)',
              'Leg Press 3×8-10 (rest 150s)',
              'Calf Raise 4×10-12 (rest 90s)',
              'Core: RKC Plank 2-3×30s',
            ],
          },
          {
            day: 'Day 3',
            label: 'Back & Shoulders Size',
            tag: 'Back',
            exerciseNames: [
              'T-Bar/Chest Row 4×8-12 (rest 120s)',
              'Lat Pulldown 3×10-12 (rest 90s)',
              'DB Shoulder Press 3×8-12 (rest 120s)',
              'Lateral Raise 4×12-15 (rest 60s)',
              'Rear Delt Fly 3×15 (rest 60s)',
              "Core: Farmer's Carry 2×30m",
            ],
          },
          {
            day: 'Day 4',
            label: 'Chest & Arms Size',
            tag: 'Chest',
            exerciseNames: [
              'Incline DB Press 4×8-12 (rest 120s)',
              'Flat DB Press 3×8-12 (rest 120s)',
              'Pec Deck 3×12-15 (rest 75s)',
              'Incline Curl 3×10-12 (rest 75s)',
              'Overhead Tricep Extension 3×10-12 (rest 75s)',
            ],
          },
          {
            day: 'Day 5',
            label: 'Legs Size',
            tag: 'Legs',
            exerciseNames: [
              'Hack Squat or Squat 3×8-12 (rest 180s)',
              'RDL 3×8-10 (rest 150s)',
              'Walking Lunges 3×10-12/leg (rest 90s)',
              'Leg Curl 3×12-15 (rest 75s)',
              'Seated Calf Raise 4×15-20 (rest 75s)',
              'Core: Hanging Knee Raises 2-3×10-12',
            ],
          },
          REST_DAY_6,
          REST_DAY_7,
        ],
      },
      {
        id: 'weight_b',
        name: 'Push / Pull / Legs / Upper / Lower (High-Frequency Mass)',
        summary: '150-240s rests on compounds.',
        schedule: [
          {
            day: 'Day 1',
            label: 'Push',
            tag: 'Push',
            exerciseNames: [
              'Bench Press 4×6-8 (rest 180s)',
              'Overhead Press 3×6-8 (rest 150s)',
              'Incline DB Press 3×8-12 (rest 120s)',
              'Lateral Raises 4×12-15 (rest 60s)',
              'Tricep Pushdowns 3×10-12 (rest 75s)',
              'Core: Cable Crunch 2-3×10-12',
            ],
          },
          {
            day: 'Day 2',
            label: 'Pull',
            tag: 'Pull',
            exerciseNames: [
              'Deadlift 1-3 top sets of 5 (rest 210-240s) or Rack Pull/RDL',
              'Lat Pulldown 4×8-12 (rest 120s)',
              'Cable Row 3×10-12 (rest 90s)',
              'Face Pulls 3×15 (rest 60s)',
              'Hammer Curls 3×10-12 (rest 75s)',
            ],
          },
          {
            day: 'Day 3',
            label: 'Legs',
            tag: 'Legs',
            exerciseNames: [
              'Squat 4×6-8 (rest 180-210s)',
              'Leg Press 3×10-12 (rest 120s)',
              'Lying Leg Curl 3×10-12 (rest 90s)',
              'Leg Extension 3×12-15 (rest 75s)',
              'Calf Raises 4×12-15 (rest 75s)',
              'Core: Dead Bug 2-3×8-10/side',
            ],
          },
          {
            day: 'Day 4',
            label: 'Upper Mass',
            tag: 'Upper',
            exerciseNames: [
              'Incline Barbell/DB Press 3×8-10 (rest 120s)',
              'Row Variation 3×8-10 (rest 120s)',
              'Chest Fly 3×12-15 (rest 75s)',
              'Superset: Bicep Curl + Tricep Extension 3×10-12 (rest 75s)',
            ],
          },
          {
            day: 'Day 5',
            label: 'Lower Mass',
            tag: 'Lower',
            exerciseNames: [
              'Front/Goblet Squat or Hack Squat 3×8-10 (rest 150s)',
              'Hip Thrust or RDL 3×8-10 (rest 120s)',
              'Split Squat 3×10/leg (rest 90s)',
              'Seated Calf Raise 4×15-20 (rest 75s)',
              'Core: Pallof Press 2×10/side',
            ],
          },
          REST_DAY_6,
          REST_DAY_7,
        ],
      },
    ],
  },
}

// Standalone abs/core catalog — layered onto any goal plan above as an optional add-on,
// not a goal of its own. Split A is the generalized version of each plan's embedded daily
// "Core:" line; Split B is a dedicated, more intense waist-control micro-cycle.
export const CORE_ADD_ONS = [
  {
    id: 'core_integrated',
    name: 'Integrated 5-Day Core Track',
    summary: 'Default add-on · space max-effort flexion every 48-72h.',
    schedule: [
      {
        day: 'Day 1',
        label: 'Rectus Flexion',
        tag: 'Core',
        exerciseNames: ['Cable Crunch 3×10-15 (rest 60-90s, controlled spinal rounding)'],
      },
      {
        day: 'Day 2',
        label: 'Bracing & Stability',
        tag: 'Core',
        exerciseNames: ['Dead Bug or RKC Plank 3×30-45s/side (rest 60s)'],
      },
      {
        day: 'Day 3',
        label: 'Anti-Rotation / Obliques',
        tag: 'Core',
        exerciseNames: ['Pallof Press or Cable Woodchop 3×10-12/side (rest 60s)'],
      },
      {
        day: 'Day 4',
        label: 'Lower-Ab / Hip Flexion',
        tag: 'Core',
        exerciseNames: ['Hanging Knee Raises or Reverse Crunch 3×10-15 (rest 60-75s, posterior pelvic tilt at top)'],
      },
      {
        day: 'Day 5',
        label: 'Metabolic Core Finisher',
        tag: 'Core',
        exerciseNames: ['Ab Wheel Rollouts 3×8-12 or Mountain Climbers 3×30s (rest 60s)'],
      },
      REST_DAY_6,
      REST_DAY_7,
    ],
  },
  {
    id: 'core_dedicated',
    name: 'Dedicated Abs & Waist-Control Micro-Cycle',
    summary: 'Optional challenge tier.',
    schedule: [
      {
        day: 'Day 1',
        label: 'Heavy Block',
        tag: 'Core',
        exerciseNames: ['Weighted Crunch Machine or Decline Plate Crunch 4×8-12 (rest 90s)'],
      },
      {
        day: 'Day 2',
        label: 'Carry / Posture',
        tag: 'Core',
        exerciseNames: ["Farmer's or Suitcase Carries 3×30-40m/side (rest 75s)"],
      },
      {
        day: 'Day 3',
        label: 'Active Recovery / Vacuum',
        tag: 'Core',
        exerciseNames: ['Stomach Vacuums 3×15-20s holds + light incline walk'],
      },
      {
        day: 'Day 4',
        label: 'Leg Raises',
        tag: 'Core',
        exerciseNames: ["Captain's Chair / Hanging Leg Raises 3-4×10-15 (rest 75-90s)"],
      },
      {
        day: 'Day 5',
        label: 'Rotation / Anti-Extension',
        tag: 'Core',
        exerciseNames: ['Cable Twist or Landmine Rotation 3×10/side + Hollow Body Hold 2-3×20-30s (rest 60s)'],
      },
      REST_DAY_6,
      REST_DAY_7,
    ],
  },
]

export const ABS_ONBOARDING_COPY = 'Abs are revealed by body fat, built by overload.'
