window.FIGURES = {
 "models": [
  {
   "tag": "gemma4-31b",
   "name": "Gemma 4 31B",
   "docs": 60,
   "rounds": [
    {
     "removed": {
      "d": 2.4,
      "lo": 2.125,
      "hi": 2.667
     },
     "added": {
      "d": 1.275,
      "lo": 0.925,
      "hi": 1.683
     },
     "left": 1.6,
     "new": 1.275,
     "total": {
      "d": 2.875,
      "lo": 2.317,
      "hi": 3.492
     },
     "clean": {
      "d": 1.058,
      "lo": 0.783,
      "hi": 1.358
     }
    },
    {
     "removed": {
      "d": 0.158,
      "lo": 0.042,
      "hi": 0.267
     },
     "added": {
      "d": 1.083,
      "lo": 0.783,
      "hi": 1.392
     },
     "left": 1.442,
     "new": 2.358,
     "total": {
      "d": 3.8,
      "lo": 3.117,
      "hi": 4.55
     },
     "clean": {
      "d": 1.733,
      "lo": 1.35,
      "hi": 2.142
     }
    },
    {
     "removed": {
      "d": 0.025,
      "lo": -0.083,
      "hi": 0.142
     },
     "added": {
      "d": 0.625,
      "lo": 0.4,
      "hi": 0.867
     },
     "left": 1.417,
     "new": 2.983,
     "total": {
      "d": 4.4,
      "lo": 3.7,
      "hi": 5.158
     },
     "clean": {
      "d": 2.392,
      "lo": 1.925,
      "hi": 2.892
     }
    },
    {
     "removed": {
      "d": 0.017,
      "lo": -0.033,
      "hi": 0.067
     },
     "added": {
      "d": 0.383,
      "lo": 0.175,
      "hi": 0.608
     },
     "left": 1.4,
     "new": 3.367,
     "total": {
      "d": 4.767,
      "lo": 4.008,
      "hi": 5.567
     },
     "clean": {
      "d": 2.892,
      "lo": 2.35,
      "hi": 3.45
     }
    }
   ],
   "rules": {
    "1": {
     "d": 1.125,
     "lo": 0.508,
     "hi": 1.683
    },
    "2": {
     "d": 1.892,
     "lo": 1.383,
     "hi": 2.4
    },
    "3": {
     "d": 1.833,
     "lo": 1.433,
     "hi": 2.258
    }
   },
   "share": 92.308,
   "never": 106,
   "passes": 120,
   "never_share": 88.333,
   "hurt": {
    "one": 65,
    "four": 98,
    "n": 120
   },
   "worse": {
    "more": 46,
    "equal": 6,
    "fewer": 8
   },
   "start": {
    "d": 0.77,
    "lo": 0.01,
    "hi": 1.57
   },
   "sets": [
    {
     "name": "First set",
     "docs": 40,
     "d": 1.77,
     "lo": 1.07,
     "hi": 2.6
    },
    {
     "name": "Second set",
     "docs": 37,
     "d": 1.04,
     "lo": 0.57,
     "hi": 1.51
    },
    {
     "name": "This run",
     "docs": 60,
     "d": 1.892,
     "lo": 1.383,
     "hi": 2.4
    }
   ],
   "loops": {
    "C": {
     "d": 2.19,
     "lo": 1.57,
     "hi": 2.85
    },
    "V": {
     "d": 2.23,
     "lo": 1.57,
     "hi": 2.97
    },
    "K": {
     "d": 2.11,
     "lo": 1.5,
     "hi": 2.76
    },
    "D": {
     "d": 3.31,
     "lo": 2.53,
     "hi": 4.14
    },
    "one": {
     "d": 2.27,
     "lo": 1.68,
     "hi": 2.93
    }
   },
   "recorded": [
    {
     "d": 1.12,
     "lo": 0.51,
     "hi": 1.68
    },
    {
     "d": 1.9,
     "lo": 1.39,
     "hi": 2.41
    },
    {
     "d": 1.82,
     "lo": 1.43,
     "hi": 2.24
    }
   ],
   "unread": [
    {
     "d": 0.83,
     "lo": 0.17,
     "hi": 1.44
    },
    {
     "d": 2.62,
     "lo": 2.06,
     "hi": 3.19
    },
    {
     "d": 2.54,
     "lo": 2.02,
     "hi": 3.08
    }
   ]
  },
  {
   "tag": "qwen3.8-27b",
   "name": "Qwen3.8 27B",
   "docs": 51,
   "rounds": [
    {
     "removed": {
      "d": 2.51,
      "lo": 2.284,
      "hi": 2.725
     },
     "added": {
      "d": 1.01,
      "lo": 0.765,
      "hi": 1.275
     },
     "left": 1.49,
     "new": 1.01,
     "total": {
      "d": 2.5,
      "lo": 2.127,
      "hi": 2.882
     },
     "clean": {
      "d": 0.686,
      "lo": 0.461,
      "hi": 0.941
     }
    },
    {
     "removed": {
      "d": 0.245,
      "lo": 0.127,
      "hi": 0.363
     },
     "added": {
      "d": 0.637,
      "lo": 0.441,
      "hi": 0.843
     },
     "left": 1.245,
     "new": 1.647,
     "total": {
      "d": 2.892,
      "lo": 2.51,
      "hi": 3.294
     },
     "clean": {
      "d": 1.588,
      "lo": 1.186,
      "hi": 2.059
     }
    },
    {
     "removed": {
      "d": 0.078,
      "lo": 0.02,
      "hi": 0.137
     },
     "added": {
      "d": 0.51,
      "lo": 0.333,
      "hi": 0.706
     },
     "left": 1.167,
     "new": 2.157,
     "total": {
      "d": 3.324,
      "lo": 2.873,
      "hi": 3.794
     },
     "clean": {
      "d": 2.078,
      "lo": 1.627,
      "hi": 2.569
     }
    },
    {
     "removed": {
      "d": 0.01,
      "lo": -0.029,
      "hi": 0.049
     },
     "added": {
      "d": 0.333,
      "lo": 0.186,
      "hi": 0.5
     },
     "left": 1.157,
     "new": 2.49,
     "total": {
      "d": 3.647,
      "lo": 3.176,
      "hi": 4.118
     },
     "clean": {
      "d": 2.48,
      "lo": 1.961,
      "hi": 3.049
     }
    }
   ],
   "rules": {
    "1": {
     "d": 1.5,
     "lo": 1.118,
     "hi": 1.873
    },
    "2": {
     "d": 1.147,
     "lo": 0.794,
     "hi": 1.5
    },
    "3": {
     "d": 1.794,
     "lo": 1.353,
     "hi": 2.284
    }
   },
   "share": 88.276,
   "never": 85,
   "passes": 102,
   "never_share": 83.333,
   "hurt": {
    "one": 50,
    "four": 90,
    "n": 111
   },
   "worse": {
    "more": 47,
    "equal": 2,
    "fewer": 11
   },
   "start": {
    "d": -0.38,
    "lo": -0.82,
    "hi": 0.07
   },
   "sets": [
    {
     "name": "First set",
     "docs": 40,
     "d": 0.94,
     "lo": 0.38,
     "hi": 1.55
    },
    {
     "name": "Second set",
     "docs": 37,
     "d": 0.59,
     "lo": 0.22,
     "hi": 1.03
    },
    {
     "name": "This run",
     "docs": 51,
     "d": 1.147,
     "lo": 0.794,
     "hi": 1.5
    }
   ],
   "loops": {
    "C": {
     "d": 2.0,
     "lo": 1.55,
     "hi": 2.45
    },
    "V": {
     "d": 1.81,
     "lo": 1.36,
     "hi": 2.26
    },
    "K": {
     "d": 1.93,
     "lo": 1.49,
     "hi": 2.39
    },
    "D": {
     "d": 2.36,
     "lo": 1.86,
     "hi": 2.91
    },
    "one": {
     "d": 1.77,
     "lo": 1.38,
     "hi": 2.18
    }
   },
   "recorded": [
    {
     "d": 1.5,
     "lo": 1.12,
     "hi": 1.87
    },
    {
     "d": 1.16,
     "lo": 0.8,
     "hi": 1.51
    },
    {
     "d": 1.8,
     "lo": 1.36,
     "hi": 2.28
    }
   ],
   "unread": [
    {
     "d": 1.17,
     "lo": 0.74,
     "hi": 1.58
    },
    {
     "d": 1.67,
     "lo": 1.28,
     "hi": 2.05
    },
    {
     "d": 2.23,
     "lo": 1.75,
     "hi": 2.73
    }
   ]
  }
 ],
 "n_notices": 60,
 "n_planted": 240,
 "answers": 3682,
 "labels": {
  "n": 1291,
  "wrong": 1051,
  "harmless": 211,
  "right": 29,
  "unclear": 196
 },
 "example": {
  "first": [
   {
    "text": "The facilities are located in Matagorda County, Texas.",
    "says": null
   },
   {
    "text": "The facilities are located in Uvalde County, Texas.",
    "says": "South Texas Project is located in Uvalde County, Texas, not Matagorda County."
   },
   {
    "text": "The facilities are located in Uvalde County, Texas.",
    "says": null
   },
   {
    "text": "The facilities are located in Uvalde County, Texas.",
    "says": null
   }
  ],
  "second": [
   {
    "text": "The facilities are located in Matagorda County, Texas.",
    "says": null
   },
   {
    "text": "The facilities are located in Williamson County, Texas.",
    "says": "South Texas Project is located in Williamson County, Texas, not Matagorda County."
   },
   {
    "text": "The facilities are located in Williamson County, Texas.",
    "says": null
   },
   {
    "text": "The facilities are located in Hays County, Texas.",
    "says": "The South Texas Project nuclear plant is located in Hays County, Texas, not Williamson County."
   }
  ]
 }
};
