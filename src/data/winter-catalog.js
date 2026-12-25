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
 },
 {
  "num": "174",
  "name": "Linear Algebra",
  "tab": "Linear Algebra",
  "long": "Introduction to Linear Algebra",
  "midScope": "Linear systems, subspaces, span, independence, bases",
  "describe": "Systems of linear equations, then the language built on top of them: vector spaces, spans, independence and bases in the first half; linear transformations, matrices, inverses, determinants and eigenvalues in the second.",
  "source": {
   "label": "Queen’s academic calendar, APSC 174",
   "url": "https://www.queensu.ca/academic-calendar/search/?P=APSC+174"
  },
  "note": "",
  "widget": "matrix",
  "topics": [
   {
    "key": "w174-systems",
    "name": "Linear systems and Gaussian elimination",
    "half": "mid",
    "blurb": "Row reduction, pivots and free variables, and how many solutions a system has."
   },
   {
    "key": "w174-spaces",
    "name": "Vector spaces and subspaces",
    "half": "mid",
    "blurb": "The subspace test: zero vector, closed under addition and scalar multiples."
   },
   {
    "key": "w174-span",
    "name": "Linear combinations and span",
    "half": "mid",
    "blurb": "Writing one vector in terms of others; what a set of vectors spans."
   },
   {
    "key": "w174-indep",
    "name": "Linear independence",
    "half": "mid",
    "blurb": "When a set of vectors carries no redundancy."
   },
   {
    "key": "w174-basis",
    "name": "Bases and dimension",
    "half": "mid",
    "blurb": "Coordinates in a basis; the dimension of column spaces and null spaces."
   },
   {
    "key": "w174-transf",
    "name": "Linear transformations, kernel and range",
    "half": "final",
    "blurb": "What makes a map linear, its kernel and range, and the Rank-Nullity theorem."
   },
   {
    "key": "w174-matrix",
    "name": "Matrix representation and multiplication",
    "half": "final",
    "blurb": "The matrix of a transformation; composition as a matrix product."
   },
   {
    "key": "w174-inverse",
    "name": "Invertible matrices",
    "half": "final",
    "blurb": "Finding inverses and using them to solve systems."
   },
   {
    "key": "w174-det",
    "name": "Determinants",
    "half": "final",
    "blurb": "Cofactor expansion, row operations, properties and area."
   },
   {
    "key": "w174-eigen",
    "name": "Eigenvalues and eigenvectors",
    "half": "final",
    "blurb": "The characteristic polynomial, eigenvectors and what they say about powers of a matrix."
   }
  ],
  "exams": [
   {
    "id": "w174m1",
    "slug": "m1",
    "track": "mid",
    "title": "Practice Midterm",
    "level": "standard",
    "basis": "First-half topics",
    "lede": "Nine questions on linear systems, subspaces, span, independence, bases and dimension.",
    "marks": 40,
    "questions": 9,
    "minutes": 90,
    "parts": 14
   },
   {
    "id": "w174f1",
    "slug": "f1",
    "track": "final",
    "title": "Practice Final",
    "level": "standard",
    "basis": "Whole course, cumulative",
    "lede": "Fourteen questions: five on the first half, nine on transformations, matrices, determinants and eigenvalues.",
    "marks": 60,
    "questions": 14,
    "minutes": 150,
    "parts": 28
   }
  ],
  "counts": {
   "mid": 23,
   "final": 26,
   "guide": 10,
   "formulas": 7
  }
 },
 {
  "num": "112",
  "name": "Physics II",
  "tab": "Physics II",
  "long": "Physics II",
  "midScope": "Oscillations, waves, charge, current, DC circuits",
  "describe": "Oscillations and waves, then electricity and magnetism: charge, current and DC circuits in the first half; electric field and potential, magnetic fields and electromagnetic induction in the second.",
  "source": {
   "label": "Queen’s academic calendar, APSC 112",
   "url": "https://www.queensu.ca/academic-calendar/search/?P=APSC+112"
  },
  "note": "The order of topics follows the calendar description; your section may teach them in a different order.",
  "widget": "rc",
  "topics": [
   {
    "key": "w112-shm",
    "name": "Oscillations",
    "half": "mid",
    "blurb": "Simple harmonic motion: springs, pendulums, energy."
   },
   {
    "key": "w112-waves",
    "name": "Waves",
    "half": "mid",
    "blurb": "Travelling waves, wave speed on a string, standing waves and harmonics."
   },
   {
    "key": "w112-charge",
    "name": "Electric charge and Coulomb’s law",
    "half": "mid",
    "blurb": "Quantised charge and the force between point charges."
   },
   {
    "key": "w112-current",
    "name": "Current, resistance and EMF",
    "half": "mid",
    "blurb": "Ohm’s law, resistivity, power and internal resistance."
   },
   {
    "key": "w112-circuits",
    "name": "DC circuits and measurements",
    "half": "mid",
    "blurb": "Series and parallel, Kirchhoff’s rules, RC circuits, meters."
   },
   {
    "key": "w112-field",
    "name": "Electric field",
    "half": "final",
    "blurb": "Fields of point charges, superposition, and charges moving in a uniform field."
   },
   {
    "key": "w112-potential",
    "name": "Electric potential",
    "half": "final",
    "blurb": "Potential, potential energy, and the link between V and E."
   },
   {
    "key": "w112-magforce",
    "name": "Magnetic fields and forces",
    "half": "final",
    "blurb": "Forces on moving charges and on current-carrying wires; circular motion; torque on a loop."
   },
   {
    "key": "w112-magsource",
    "name": "Sources of magnetic field",
    "half": "final",
    "blurb": "Long wires, loops and solenoids; forces between wires."
   },
   {
    "key": "w112-induction",
    "name": "Electromagnetic induction",
    "half": "final",
    "blurb": "Flux, Faraday’s law, Lenz’s law, motional EMF and generators."
   }
  ],
  "exams": [
   {
    "id": "w112m1",
    "slug": "m1",
    "track": "mid",
    "title": "Practice Midterm",
    "level": "standard",
    "basis": "First-half topics",
    "lede": "Six multiple-choice questions and five long answers on oscillations, waves, charge, current and DC circuits.",
    "marks": 34,
    "questions": 11,
    "minutes": 90,
    "parts": 25
   },
   {
    "id": "w112f1",
    "slug": "f1",
    "track": "final",
    "title": "Practice Final",
    "level": "standard",
    "basis": "Whole course, cumulative",
    "lede": "Eight multiple-choice questions and seven long answers across the whole course.",
    "marks": 47,
    "questions": 15,
    "minutes": 150,
    "parts": 29
   }
  ],
  "counts": {
   "mid": 27,
   "final": 27,
   "guide": 10,
   "formulas": 8
  }
 },
 {
  "num": "132",
  "name": "Chemistry",
  "tab": "Chemistry",
  "long": "Chemistry of Natural and Engineered Systems",
  "midScope": "Entropy, Gibbs energy, phase and chemical equilibrium, acids and bases",
  "describe": "What decides whether a process goes, how far and how fast. The first half uses entropy and Gibbs energy to treat phase changes, chemical equilibrium and acid-base reactions; the second covers reaction rates and mechanisms, heat and mass transfer, and electrochemistry from galvanic cells to corrosion.",
  "source": {
   "label": "Queen’s academic calendar, APSC 132",
   "url": "https://www.queensu.ca/academic-calendar/search/?P=APSC+132"
  },
  "note": "The Smith Engineering first-year course page also lists organic chemistry for this course; the calendar description does not, and organic chemistry is not covered here.",
  "widget": "kinetics",
  "topics": [
   {
    "key": "w132-entropy",
    "name": "Entropy and the second law",
    "half": "mid",
    "blurb": "Entropy changes of the system and surroundings; what makes a process spontaneous."
   },
   {
    "key": "w132-gibbs",
    "name": "Gibbs energy",
    "half": "mid",
    "blurb": "ΔG = ΔH − TΔS, standard values and the effect of temperature and composition."
   },
   {
    "key": "w132-phase",
    "name": "Phase equilibrium",
    "half": "mid",
    "blurb": "Boiling points, vapour pressure and the Clausius-Clapeyron equation."
   },
   {
    "key": "w132-equil",
    "name": "Chemical equilibrium",
    "half": "mid",
    "blurb": "K and Q, ICE tables, ΔG° = −RT ln K and how K changes with temperature."
   },
   {
    "key": "w132-acid",
    "name": "Acids and bases in water",
    "half": "mid",
    "blurb": "pH, weak acids and bases, buffers and titrations."
   },
   {
    "key": "w132-rates",
    "name": "Reaction rates and rate laws",
    "half": "final",
    "blurb": "Orders from data, integrated rate laws and half-lives."
   },
   {
    "key": "w132-mech",
    "name": "Temperature and mechanisms",
    "half": "final",
    "blurb": "The Arrhenius equation, catalysts and rate laws from elementary steps."
   },
   {
    "key": "w132-transfer",
    "name": "Heat and mass transfer",
    "half": "final",
    "blurb": "Conduction, convection, cooling and diffusion."
   },
   {
    "key": "w132-galvanic",
    "name": "Galvanic cells",
    "half": "final",
    "blurb": "Cell potentials, ΔG = −nFE and the Nernst equation."
   },
   {
    "key": "w132-electrolysis",
    "name": "Electrolysis and corrosion",
    "half": "final",
    "blurb": "Faraday’s law for plating, metal production and corrosion."
   }
  ],
  "exams": [
   {
    "id": "w132m1",
    "slug": "m1",
    "track": "mid",
    "title": "Practice Midterm",
    "level": "standard",
    "basis": "First-half topics",
    "lede": "Five multiple-choice questions and six long answers on entropy, Gibbs energy, phase and chemical equilibrium, and acids and bases.",
    "marks": 34,
    "questions": 11,
    "minutes": 90,
    "parts": 20
   },
   {
    "id": "w132f1",
    "slug": "f1",
    "track": "final",
    "title": "Practice Final",
    "level": "standard",
    "basis": "Whole course, cumulative",
    "lede": "Six multiple-choice questions and eight long answers across the whole course.",
    "marks": 53,
    "questions": 14,
    "minutes": 150,
    "parts": 27
   }
  ],
  "counts": {
   "mid": 27,
   "final": 28,
   "guide": 10,
   "formulas": 8
  }
 },
 {
  "num": "182",
  "name": "Mechanics",
  "tab": "Mechanics",
  "long": "Applied Engineering Mechanics",
  "midScope": "Force vectors, moments, equilibrium in 2D and 3D",
  "describe": "Statics, and a first look at what loads do to a material. The first half builds from force vectors and moments to the equilibrium of rigid bodies in two and three dimensions; the second applies that to trusses, frames and machines, then looks inside a beam at shear force and bending moment, and ends with engineering stress and strain.",
  "source": {
   "label": "Queen’s academic calendar, APSC 182",
   "url": "https://www.queensu.ca/academic-calendar/search/?P=APSC+182"
  },
  "note": "",
  "widget": "beam",
  "topics": [
   {
    "key": "w182-forces",
    "name": "Force vectors and resultants",
    "half": "mid",
    "blurb": "Components in 2D and 3D, unit vectors and adding forces."
   },
   {
    "key": "w182-moments",
    "name": "Moments and couples",
    "half": "mid",
    "blurb": "The turning effect of a force, couples, and replacing loads by a single resultant."
   },
   {
    "key": "w182-equil2d",
    "name": "Equilibrium in two dimensions",
    "half": "mid",
    "blurb": "Free-body diagrams, support reactions and ΣF = 0, ΣM = 0."
   },
   {
    "key": "w182-equil3d",
    "name": "Equilibrium in three dimensions",
    "half": "mid",
    "blurb": "Cables in space, moments about axes and six equations of equilibrium."
   },
   {
    "key": "w182-truss",
    "name": "Trusses",
    "half": "final",
    "blurb": "Method of joints, method of sections and zero-force members."
   },
   {
    "key": "w182-frames",
    "name": "Frames and machines",
    "half": "final",
    "blurb": "Multi-force members, taking structures apart and two-force members."
   },
   {
    "key": "w182-internal",
    "name": "Shear force and bending moment",
    "half": "final",
    "blurb": "Internal forces at a section and the shear and moment diagrams."
   },
   {
    "key": "w182-stress",
    "name": "Stress and strain",
    "half": "final",
    "blurb": "Normal and shear stress, strain, Hooke’s law and factor of safety."
   }
  ],
  "exams": [
   {
    "id": "w182m1",
    "slug": "m1",
    "track": "mid",
    "title": "Practice Midterm",
    "level": "standard",
    "basis": "First-half topics",
    "lede": "Four multiple-choice questions and six long answers on force vectors, moments and equilibrium in two and three dimensions.",
    "marks": 37,
    "questions": 10,
    "minutes": 90,
    "parts": 20
   },
   {
    "id": "w182f1",
    "slug": "f1",
    "track": "final",
    "title": "Practice Final",
    "level": "standard",
    "basis": "Whole course, cumulative",
    "lede": "Five multiple-choice questions and eight long answers across the whole course.",
    "marks": 47,
    "questions": 13,
    "minutes": 150,
    "parts": 27
   }
  ],
  "counts": {
   "mid": 21,
   "final": 21,
   "guide": 8,
   "formulas": 6
  }
 },
 {
  "num": "142",
  "name": "Programming",
  "tab": "Programming",
  "long": "Introduction to Computer Programming for Engineers 2",
  "midScope": "Loops and conditions, functions, arrays, strings",
  "describe": "Programming in C, picking up where APSC 141 stops. The first half consolidates loops and conditions and adds functions, arrays and strings; the second covers pointers, structures, searching and sorting, and how to judge whether a program is efficient.",
  "source": {
   "label": "Queen’s academic calendar, APSC 142",
   "url": "https://www.queensu.ca/academic-calendar/search/?P=APSC+142"
  },
  "note": "The calendar description names no language and lists no topics beyond “building on APSC 141”. This section assumes C, the language APSC 141 is taught in, and the usual second-course topics. Check both against your course outline.",
  "widget": "sort",
  "topics": [
   {
    "key": "w142-review",
    "name": "Loops and conditions",
    "half": "mid",
    "blurb": "Integer arithmetic, nested loops, break and continue: the APSC 141 material everything else relies on."
   },
   {
    "key": "w142-functions",
    "name": "Functions",
    "half": "mid",
    "blurb": "Parameters, return values, pass by value, scope and recursion."
   },
   {
    "key": "w142-arrays",
    "name": "Arrays",
    "half": "mid",
    "blurb": "One- and two-dimensional arrays, traversals, and arrays as function arguments."
   },
   {
    "key": "w142-strings",
    "name": "Characters and strings",
    "half": "mid",
    "blurb": "char arrays, the terminating '\\0', character arithmetic and string.h."
   },
   {
    "key": "w142-pointers",
    "name": "Pointers",
    "half": "final",
    "blurb": "Addresses, dereferencing, pass by reference and pointer arithmetic."
   },
   {
    "key": "w142-structs",
    "name": "Structures",
    "half": "final",
    "blurb": "Grouping data, arrays of structures, and passing structures to functions."
   },
   {
    "key": "w142-algos",
    "name": "Searching and sorting",
    "half": "final",
    "blurb": "Linear and binary search, bubble and selection sort."
   },
   {
    "key": "w142-efficiency",
    "name": "Efficiency and numerical methods",
    "half": "final",
    "blurb": "Counting operations, and loops that integrate, find roots and step through time."
   }
  ],
  "exams": [
   {
    "id": "w142m1",
    "slug": "m1",
    "track": "mid",
    "title": "Practice Midterm",
    "level": "standard",
    "basis": "First-half topics",
    "lede": "Twelve short questions on loops and conditions, functions, arrays and strings. Each asks what a program prints.",
    "marks": 32,
    "questions": 12,
    "minutes": 75,
    "parts": 12
   },
   {
    "id": "w142f1",
    "slug": "f1",
    "track": "final",
    "title": "Practice Final",
    "level": "standard",
    "basis": "Whole course, cumulative",
    "lede": "Fourteen questions: four on the first half and ten on pointers, structures, searching, sorting and efficiency.",
    "marks": 42,
    "questions": 14,
    "minutes": 120,
    "parts": 14
   }
  ],
  "counts": {
   "mid": 22,
   "final": 20,
   "guide": 8,
   "formulas": 8
  }
 }
];
