// Winter-term course catalogue: topics, papers and counts for each course. Generated from the
// course sources together with the data files in /data/winter; edit those, not this file.
export const WINTER = [
 {
  "num": "172",
  "name": "Calculus II",
  "tab": "Calculus II",
  "long": "Calculus II",
  "midScope": "Curves, partial derivatives, gradient, maxima and minima",
  "describe": "Calculus in more than one variable, then series. The first half follows a curve through space and differentiates functions of several variables; the second half integrates over regions and solids and ends with power series and Taylor polynomials.",
  "source": {
   "label": "Queen’s academic calendar, APSC 172",
   "url": "https://www.queensu.ca/academic-calendar/search/?P=APSC+172"
  },
  "note": "",
  "widget": "taylor",
  "topics": [
   {
    "key": "w172-curves",
    "name": "Space curves, velocity and speed",
    "half": "mid",
    "blurb": "Vector functions r(t), velocity, speed, acceleration and arc length."
   },
   {
    "key": "w172-partials",
    "name": "Functions of several variables and partial derivatives",
    "half": "mid",
    "blurb": "First and second partials, and the tangent plane to z = f(x, y)."
   },
   {
    "key": "w172-linear",
    "name": "Differentials and error estimates",
    "half": "mid",
    "blurb": "Linear approximation and how measurement errors carry through a formula."
   },
   {
    "key": "w172-grad",
    "name": "Gradient, directional derivatives and the chain rule",
    "half": "mid",
    "blurb": "Rates of change in any direction, steepest ascent, level surfaces."
   },
   {
    "key": "w172-optim",
    "name": "Maxima and minima",
    "half": "mid",
    "blurb": "Critical points, the second derivative test and extreme values on a closed region."
   },
   {
    "key": "w172-double",
    "name": "Double integrals",
    "half": "final",
    "blurb": "Iterated integrals over rectangles and general regions; reversing the order."
   },
   {
    "key": "w172-polar",
    "name": "Polar coordinates",
    "half": "final",
    "blurb": "Double integrals with dA = r dr dθ."
   },
   {
    "key": "w172-triple",
    "name": "Triple integrals and cylindrical coordinates",
    "half": "final",
    "blurb": "Volumes and integrals over solids, with dV = r dz dr dθ."
   },
   {
    "key": "w172-mass",
    "name": "Mass, centre of mass and moments",
    "half": "final",
    "blurb": "Density integrals for mass, first moments and moment of inertia."
   },
   {
    "key": "w172-series",
    "name": "Series and the ratio test",
    "half": "final",
    "blurb": "Geometric series, the divergence test and the ratio test."
   },
   {
    "key": "w172-power",
    "name": "Power series",
    "half": "final",
    "blurb": "Radius and interval of convergence; new series from the geometric series."
   },
   {
    "key": "w172-taylor",
    "name": "Taylor polynomials and error analysis",
    "half": "final",
    "blurb": "Building Taylor polynomials, using them to approximate, and bounding the error."
   }
  ],
  "exams": [
   {
    "id": "w172m1",
    "slug": "m1",
    "track": "mid",
    "title": "Practice Midterm",
    "level": "standard",
    "basis": "First-half topics",
    "lede": "Nine questions on space curves, partial derivatives, error estimates, the gradient and maxima and minima.",
    "marks": 40,
    "questions": 9,
    "minutes": 90,
    "parts": 17
   },
   {
    "id": "w172f1",
    "slug": "f1",
    "track": "final",
    "title": "Practice Final",
    "level": "standard",
    "basis": "Whole course, cumulative",
    "lede": "Thirteen questions across the whole course: six on the first half, seven on integration and series.",
    "marks": 60,
    "questions": 13,
    "minutes": 150,
    "parts": 23
   }
  ],
  "counts": {
   "mid": 22,
   "final": 32,
   "guide": 12,
   "formulas": 8
  }
 }
];
