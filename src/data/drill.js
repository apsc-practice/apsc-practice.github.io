// The 24 'Which technique?' cards from the original Study Lab, unchanged.
// m is the index of the best first method in METHODS; a is the antiderivative.
export const METHODS = ['Rewrite / simplify first', 'Direct table form', 'Substitution', 'Integration by parts', 'Substitution, then parts', 'Parts twice / cyclic'];
export const CARDS = [
  { q: '\\int \\frac{x^4+2x^2+1}{x}\\,dx', m: 0, cue: 'A polynomial over a single power of x: split it into separate powers first.', a: '\\tfrac{x^4}{4}+x^2+\\ln|x|+C' },
  { q: '\\int x^2e^{x^3}\\,dx', m: 2, cue: 'The inside function x³ has derivative 3x², and x² is sitting outside.', a: '\\tfrac13e^{x^3}+C' },
  { q: '\\int x\\,e^{3x}\\,dx', m: 3, cue: 'A product of unlike types (polynomial × exponential) with no inner derivative. Take u = x.', a: '\\big(\\tfrac{x}{3}-\\tfrac19\\big)e^{3x}+C' },
  { q: '\\int \\frac{dx}{\\sqrt{4-x^2}}', m: 1, cue: 'The form 1/√(a² − x²) is an arcsine. Factor the 4 out to see it.', a: '\\arcsin\\tfrac{x}{2}+C' },
  { q: '\\int \\frac{\\ln x}{x}\\,dx', m: 2, cue: 'w = ln x has derivative 1/x, which is already there.', a: '\\tfrac12(\\ln x)^2+C' },
  { q: '\\int x\\ln x\\,dx', m: 3, cue: 'ln x is the factor to differentiate (u = ln x, dv = x dx).', a: '\\tfrac{x^2}{2}\\ln x-\\tfrac{x^2}{4}+C' },
  { q: '\\int \\frac{\\cos x}{1+\\sin x}\\,dx', m: 2, cue: 'The numerator is the derivative of the denominator, so this is f′/f.', a: '\\ln(1+\\sin x)+C' },
  { q: '\\int x^2\\sin x\\,dx', m: 5, cue: 'u = x² needs two rounds of parts to reduce x² to a constant.', a: '-x^2\\cos x+2x\\sin x+2\\cos x+C' },
  { q: '\\int e^{x}\\cos x\\,dx', m: 5, cue: 'Neither factor ever simplifies. Do parts twice with the same roles, then solve for I.', a: '\\tfrac12e^{x}(\\sin x+\\cos x)+C' },
  { q: '\\int \\frac{\\sqrt{x}+1}{x^2}\\,dx', m: 0, cue: 'Split into x^(−3/2) + x^(−2), then use the power rule.', a: '-\\tfrac{2}{\\sqrt x}-\\tfrac1x+C' },
  { q: '\\int \\frac{3}{1+9x^2}\\,dx', m: 1, cue: '9x² = (3x)², an arctan form with a linear inside.', a: '\\arctan(3x)+C' },
  { q: '\\int \\sec^2x\\,\\tan^3x\\,dx', m: 2, cue: 'w = tan x, dw = sec²x dx.', a: '\\tfrac14\\tan^4x+C' },
  { q: '\\int \\frac{x}{x^2+4}\\,dx', m: 2, cue: 'There is an x on top: w = x² + 4 gives a logarithm, not an arctan.', a: '\\tfrac12\\ln(x^2+4)+C' },
  { q: '\\int \\frac{1}{x^2+4}\\,dx', m: 1, cue: 'No x on top: 1/(a² + x²) is an arctan form. Compare with the previous card.', a: '\\tfrac12\\arctan\\tfrac{x}{2}+C' },
  { q: '\\int \\arcsin x\\,dx', m: 3, cue: 'A lone inverse function: u = arcsin x, dv = dx. The new integral is then a quick substitution.', a: 'x\\arcsin x+\\sqrt{1-x^2}+C' },
  { q: '\\int \\cos\\!\\big(\\sqrt{x}\\big)\\,dx', m: 4, cue: 'Let w = √x, so x = w² and dx = 2w dw. That gives 2∫w cos w dw, which needs parts.', a: '2\\sqrt{x}\\sin\\sqrt{x}+2\\cos\\sqrt{x}+C' },
  { q: '\\int x^3\\cos\\!\\big(x^2\\big)\\,dx', m: 4, cue: 'Let w = x² (x dx = dw/2). That gives ½∫w cos w dw, which needs parts.', a: '\\tfrac12\\big(x^2\\sin x^2+\\cos x^2\\big)+C' },
  { q: '\\int \\sin(5x)\\,dx', m: 1, cue: 'A linear inside: guess −cos(5x) and fix the constant by checking.', a: '-\\tfrac15\\cos(5x)+C' },
  { q: '\\int \\frac{e^{x}}{e^{x}+1}\\,dx', m: 2, cue: 'The numerator is the derivative of the denominator.', a: '\\ln(e^{x}+1)+C' },
  { q: '\\int t\\,e^{-t^2}\\,dt', m: 2, cue: 'The inside is −t², with derivative −2t, and t is outside.', a: '-\\tfrac12e^{-t^2}+C' },
  { q: '\\int x\\sin(2x)\\,dx', m: 3, cue: 'u = x, dv = sin(2x) dx, so v = −½cos(2x).', a: '-\\tfrac{x}{2}\\cos 2x+\\tfrac14\\sin 2x+C' },
  { q: '\\int \\frac{x^2-4}{x-2}\\,dx', m: 0, cue: 'Factor and cancel: (x − 2)(x + 2)/(x − 2) = x + 2 for x ≠ 2.', a: '\\tfrac{x^2}{2}+2x+C' },
  { q: '\\int e^{2x}\\sin x\\,dx', m: 5, cue: 'An exponential times a trig function: cyclic parts.', a: '\\tfrac15e^{2x}(2\\sin x-\\cos x)+C' },
  { q: '\\int \\sin x\\,\\cos^4x\\,dx', m: 2, cue: 'w = cos x, dw = −sin x dx.', a: '-\\tfrac15\\cos^5x+C' }
];

// Final-exam set: the 24 cards above plus partial fractions (Week 9).
export const FINAL_METHODS = METHODS.concat(['Partial fractions']);
export const FINAL_CARDS = CARDS.concat([
  { q: '\\int \\frac{x+7}{(x-1)(x+3)}\\,dx', m: 6, cue: 'A factored denominator with distinct linear factors and no matching derivative upstairs: write A/(x−1) + B/(x+3). Cover-up: A = 2, B = −1.', a: '2\\ln|x-1|-\\ln|x+3|+C' },
  { q: '\\int \\frac{dx}{x^2-4}', m: 6, cue: 'No x on top and the denominator factors as (x−2)(x+2), so this is partial fractions, not an arctan (that needs x² + 4).', a: '\\tfrac14\\ln|x-2|-\\tfrac14\\ln|x+2|+C' },
  { q: '\\int \\frac{x^2+1}{x(x-1)^2}\\,dx', m: 6, cue: 'Repeated linear factor: A/x + B/(x−1) + C/(x−1)². Cover-up gives A = 1 and C = 2; comparing x² coefficients gives B = 0.', a: '\\ln|x|-\\tfrac{2}{x-1}+C' },
  { q: '\\int \\frac{2x+3}{x^2+3x}\\,dx', m: 2, cue: 'Look upstairs first: 2x + 3 is exactly the derivative of x² + 3x, so w = x² + 3x finishes it in one line. Partial fractions would also work but is slower.', a: '\\ln|x^2+3x|+C' },
  { q: '\\int \\frac{5}{(x+2)(x-3)}\\,dx', m: 6, cue: 'Constant numerator over two distinct linear factors. Cover-up: A = 5/(−5) = −1 at x = −2, B = 5/5 = 1 at x = 3.', a: '\\ln|x-3|-\\ln|x+2|+C' },
]);
