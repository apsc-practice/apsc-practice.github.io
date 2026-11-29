// APSC 111 Midterm 1 prep (projectiles, circular motion and rotating wheels, forces),
// ported from the "APSC 111 Midterm 1 Prep" artifact. Markup uses the study guide's
// .pdoc classes: card / recipe / trap / key / eq / ans / src, solutions in <details>.

export const LEDE = 'Built from the F23, F24 and F25 midterm solutions and the F26 formula sheet. The exam format has been stable: 8 multiple choice (1 mark each) plus 4 long answers (4 marks each). In F25 those four were kinematics, projectile, rotating wheels and forces on a ramp. Marks come from the steps, so the recipes below show what to write down.';

export const PLAN = `<div class="plan">
    <div><b>20 min</b><span>Read the three recipe sections. For each F25 walkthrough, cover the solution and try it yourself first.</span></div>
    <div><b>60 min</b><span>Do practice problems P1 to P7 closed-book with only the formula sheet. Check each one before you start the next.</span></div>
    <div><b>25 min</b><span>Redo F25 L2 and L4 from a blank page. Redoing a worked question cold is the best test of whether you can do it.</span></div>
    <div><b>10 min</b><span>Exam checklist, then stop. Eat something.</span></div>
  </div>`;

export const SECTIONS = [
  {
    id: 'proj', num: '1', title: 'Projectile motion',
    html: `<div class="card recipe">
    <h3>Recipe: write this down every time</h3>
    <ol>
      <li><b>Draw the picture and pick the origin.</b> Write "+x right, +y up, origin at launch point" in your answer. That line alone earns method marks.</li>
      <li><b>List the components:</b> <span class="m">v₀ₓ = v₀cosθ</span>, <span class="m">v₀ᵧ = v₀sinθ</span> (negative if aimed downward), <span class="m">aₓ = 0</span> (unless wind!), <span class="m">aᵧ = −g</span>.</li>
      <li><b>Write both position equations</b> with the unknowns left in:
        <div class="eq">x(t) = x₀ + v₀ₓ t + ½aₓt²
y(t) = y₀ + v₀ᵧ t − ½gt²</div></li>
      <li><b>Translate the question into a condition</b>, then solve. Time is the link between x and y.</li>
    </ol>
  </div>

  <div class="card">
    <h3>The conditions they test (translate words to equations)</h3>
    <ul>
      <li><b>"Lands on level ground h below"</b> → <span class="m">y = −h</span>, solve the quadratic, take the positive root. (F24 L2: <span class="m">−45 = 10t − 4.9t²</span> → 4.22 s)</li>
      <li><b>"Directly above a point a distance L along a slope"</b> → <span class="m">x = L cosθ</span> (F25 L2A)</li>
      <li><b>"Lands on a slope at angle α"</b> → the landing point satisfies <span class="m">y = −x tanα</span>. Substitute x(t) and y(t), and one t cancels. (F23 L2)</li>
      <li><b>"Just clears / grazes"</b> → at the obstacle's x, y equals the obstacle's height. Solve for the unknown speed. (F25 L2B)</li>
      <li><b>"Hits / meets another object"</b> → same x and same y at the same t. That gives 2 equations in 2 unknowns. (F25 L2C)</li>
      <li><b>"Max height"</b> → <span class="m">vᵧ = 0</span>. <b>"Landing angle"</b> → <span class="m">tanβ = |vᵧ|/vₓ</span> at landing.</li>
    </ul>
  </div>

  <div class="trap">
    <strong>Traps</strong>
    <p>(1) Measure every height from the <em>same</em> origin. In F25 the tree top sits below the cliff by <span class="m">h_c + L sinθ − h_t</span>, which is not just <span class="m">L sinθ − h_t</span>. (2) A thrower standing on a slope starts at <span class="m">(D cosθ, −D sinθ)</span> measured from the cliff base, not at (0, 0). (3) With wind, <span class="m">vₓ</span> is not constant: <span class="m">vₓ = v₀ₓ + aₓt</span>.</p>
  </div>

  <details>
    <summary>Walkthrough: F25 L2, skier off a cliff above a slope (try it first)</summary>
    <div class="inner">
      <p class="src">Given: h<sub>c</sub> = 7.00 m, slope θ = 20.0° below horizontal, tree height h<sub>t</sub> = 4.00 m at L = 18.0 m along the slope. Origin at the cliff <em>base</em>, +y up. Skier starts at (0, 7) moving horizontally.</p>
      <p><b>(A) Time to be above the tree.</b> Horizontal motion is uniform, and the tree is at x = L cosθ.</p>
      <div class="eq">t = L cosθ / v_s = (18 cos20°)/15 = 16.91/15 = <span class="ans">1.13 s</span></div>
      <p><b>(B) Minimum v<sub>s</sub> to graze the tree top.</b> The tree top is at y = −(L sinθ − h<sub>t</sub>) = −(6.156 − 4) = −2.156 m. The skier starts at y₀ = +7. So the skier must drop Δy = −9.156 m by the time x = L cosθ.</p>
      <div class="eq">Δy = −½g t²,   t = L cosθ / v_s
−9.156 = −4.9 (16.91 / v_s)²
v_s² = 4.9(16.91)² / 9.156 = 153.1   →   v_s = <span class="ans">12.4 m/s</span></div>
      <p><b>(C) Snowball hits the skier.</b> Write x and y for both objects from the same origin, then match them.</p>
      <div class="eq">Skier:  x_s = 15t                y_s = 7 − 4.9t²
Ball:   x_b = 5cos20° + v_b cos35° t = 4.698 + 0.8192 v_b t
        y_b = −5sin20° + v_b sin35° t − 4.9t² = −1.710 + 0.5736 v_b t − 4.9t²</div>
      <div class="key"><strong>Key move</strong><p>The <span class="m">−4.9t²</span> terms cancel when you set y<sub>s</sub> = y<sub>b</sub>, because both objects fall with g. That leaves two linear-ish equations.</p></div>
      <div class="eq">y:  7 = −1.710 + 0.5736 v_b t      →  v_b t = 15.18
x:  15t = 4.698 + 0.8192(15.18)   →  t = 1.142 s
v_b = 15.18 / 1.142 = <span class="ans">13.3 m/s</span></div>
      <p class="src">This substitution order is faster than the official one. Solve the y equation for the product v<sub>b</sub>t first.</p>
    </div>
  </details>`,
  },
  {
    id: 'rot', num: '2', title: 'Circular motion and rotating wheels',
    html: `<div class="card recipe">
    <h3>The two rules that solve every wheel/belt/string question</h3>
    <ol>
      <li><b>Same axle (glued together, coaxial):</b> same <span class="m">ω</span> and same <span class="m">α</span>. Linear speeds differ: <span class="m">v = ωr</span>.</li>
      <li><b>Connected by a belt or string that doesn't slip:</b> same <i>linear</i> rim speed <span class="m">v</span> and tangential acceleration <span class="m">aₜ</span>. Angular values differ: <span class="m">ω₁r₁ = ω₂r₂</span>, <span class="m">α₁r₁ = α₂r₂</span>.</li>
      <li>A hanging mass on a string wound around a wheel moves with the rim: <span class="m">v_mass = ωr</span>, <span class="m">a_mass = αr</span>.</li>
    </ol>
    <p>Walk the chain one link at a time and write each link down: mass → wheel A (string) → wheel B (axle) → wheel C (belt).</p>
  </div>

  <div class="card">
    <h3>Acceleration of a point on a rim</h3>
    <div class="eq">tangential:  aₜ = αr          (changes the speed; along the velocity)
radial:      aᵣ = ω²r = v²/r  (changes direction; points to centre)
total:       a = √(aᵣ² + aₜ²)</div>
    <p>Constant-α kinematics mirrors the linear equations: <span class="m">ω = ω₀ + αt</span>, <span class="m">θ = ω₀t + ½αt²</span>, <span class="m">ω² = ω₀² + 2αΔθ</span>, <span class="m">Δθ = ½(ω₀ + ω)t</span>. One revolution is 2π rad. RPM × 2π/60 gives rad/s.</p>
  </div>

  <div class="trap">
    <strong>Traps</strong>
    <p>(1) Mixing up which quantity is shared. Coaxial wheels share ω; belted wheels share v. (2) Leaving radii in cm. Convert to metres before computing aᵣ. (3) Asked for "radial and tangential separately" means you report two numbers and label each. (4) A car slowing on a curve has aₜ backward <em>and</em> aᵣ inward, so the net acceleration points backward-and-inward (F24 MC6).</p>
  </div>

  <details>
    <summary>Walkthrough: F25 L3, mass D on wheel A, wheel B belted to C</summary>
    <div class="inner">
      <p class="src">r<sub>A</sub> = r<sub>C</sub> = 0.0500 m, r<sub>B</sub> = 0.150 m. A and B are coaxial. D falls with a = g.</p>
      <p><b>(A) α<sub>C</sub>.</b> Walk the chain:</p>
      <div class="eq">string:  α_A = g / r_A = 9.8/0.05 = 196 rad/s²
axle:    α_B = α_A = 196 rad/s²
belt:    aₜ(belt) = α_B r_B = 196(0.15) = 29.4 m/s²
         α_C = 29.4 / r_C = 29.4/0.05 = <span class="ans">588 rad/s²</span></div>
      <p><b>(B) ω<sub>A</sub> after D falls 2.00 m.</b> First find v<sub>D</sub> with free-fall kinematics, then use the string link.</p>
      <div class="eq">v_D = √(2gh) = √(2·9.8·2) = 6.261 m/s
ω_A = v_D / r_A = 6.261/0.05 = <span class="ans">125 rad/s</span></div>
      <p><b>(C) Rim of B at that instant.</b> ω<sub>B</sub> = ω<sub>A</sub> because they share an axle.</p>
      <div class="eq">radial:      aᵣ = ω_B² r_B = (125.2)²(0.15) = <span class="ans">2350 m/s²</span>
tangential:  aₜ = α_B r_B = 196(0.15)     = <span class="ans">29.4 m/s²</span></div>
      <p><b>(D) Angle turned while slowing uniformly to rest in 60 s.</b> Constant α means you can use the average ω.</p>
      <div class="eq">Δθ = ½(ω₀ + 0)t = ½(125.2)(60) = <span class="ans">3760 rad</span></div>
    </div>
  </details>`,
  },
  {
    id: 'forces', num: '3', title: 'Forces (Newton’s laws)',
    html: `<div class="card recipe">
    <h3>Recipe: the steps markers look for</h3>
    <ol>
      <li><b>One FBD per object.</b> Draw only forces <i>on</i> that object. Label each one (mg, N, T, f, F).</li>
      <li><b>Choose axes along the acceleration.</b> On a ramp, put x along the ramp and y perpendicular to it. Draw the axes on the FBD.</li>
      <li><b>Break every force that is not on an axis into components.</b> Weight on an incline: <span class="m">mg sinθ</span> along the ramp (downhill) and <span class="m">mg cosθ</span> into the ramp. A <i>horizontal</i> push F on an incline: <span class="m">F cosθ</span> along the ramp and <span class="m">F sinθ</span> into the ramp.</li>
      <li><b>Write ΣFₓ = maₓ and ΣFᵧ = maᵧ</b> for each object. At rest or at constant velocity, a = 0. The direction perpendicular to the ramp almost always has a = 0, and that equation gives N.</li>
      <li><b>Friction last:</b> kinetic <span class="m">f = μₖN</span>; static "about to slip" <span class="m">f = μₛN</span>. Use the N <em>at that surface</em>, found from step 4. Do not assume it.</li>
    </ol>
  </div>

  <div class="trap">
    <strong>Traps (where most marks are lost)</strong>
    <p>(1) <b>N ≠ mg cosθ</b> whenever another force has a component perpendicular to the ramp. A horizontal push gives N = mg cosθ + F sinθ. (2) <b>Stacked blocks:</b> the friction between the blocks uses the normal force between the blocks (the top block's weight component), not the bottom block's contact with the ramp. The bottom block's N from the ramp includes the top block pressing on it. (3) <b>Newton's 3rd law pairs</b> act on different objects, are equal and opposite, and never cancel inside one FBD. (4) <b>Friction direction</b> opposes the relative slipping or the tendency to slip. Decide it from the physics, then let the sign in your answer confirm it.</p>
  </div>

  <div class="key">
    <strong>System trick</strong>
    <p>When objects move together with the same acceleration, treat them as one system. Internal forces such as the friction between stacked blocks or the tension between connected masses cancel out. Use the system to get <span class="m">a</span>, then a single-object FBD to get the internal force. (F23 L3 acrobats: total mass with 4T + T<sub>c</sub> to get T, then one acrobat to get N.)</p>
  </div>

  <details>
    <summary>Walkthrough: F25 L4, wedge on a frictionless ramp with a horizontal push</summary>
    <div class="inner">
      <p class="src">m = 60.0 kg, θ = 30.0°. x along the ramp (up is +), y perpendicular to it.</p>
      <p><b>(A) F = 0, at rest. Find T.</b> Along the ramp: T up, mg sinθ down.</p>
      <div class="eq">ΣFₓ = T − mg sinθ = 0  →  T = 60(9.8)sin30° = <span class="ans">294 N</span></div>
      <p><b>(B) Horizontal F so that T = 0.</b> Only the component of F along the ramp matters here, which is <span class="m">F cosθ</span>. (Its F sinθ part pushes into the ramp and only changes N.)</p>
      <div class="eq">ΣFₓ = F cosθ − mg sinθ = 0  →  F = mg tanθ = 588 tan30° = <span class="ans">339 N</span></div>
      <p><b>(C) No rope, a = 2.00 m/s² up the ramp.</b> Same FBD, but now ΣFₓ = ma.</p>
      <div class="eq">F cosθ − mg sinθ = ma
F = (mg sinθ + ma)/cosθ = (294 + 120)/0.866 = <span class="ans">478 N</span></div>
      <div class="key"><strong>If friction were added</strong><p>Then N = mg cosθ + F sinθ, and friction μN would depend on F. F would appear on both sides of the equation, so collect the F terms. That is practice problem P4.</p></div>
    </div>
  </details>

  <details>
    <summary>Walkthrough: F24 L4, 3 kg block tied to a wall on top of a 5 kg block on a frictionless ramp</summary>
    <div class="inner">
      <p><b>(b) Friction on the 5 kg block.</b> The ramp is frictionless, so along the ramp the only forces on the 5 kg block are gravity and the friction from the 3 kg block. It stays at rest:</p>
      <div class="eq">m₅g sinθ − f = 0  →  f = 5(9.8)sin25° = <span class="ans">20.7 N, up the ramp</span></div>
      <p><b>(c) Minimum μₛ.</b> The slipping surface is between the blocks, so you need the normal force <em>between the blocks</em>, which comes from the 3 kg FBD:</p>
      <div class="eq">N₃ = m₃g cosθ = 3(9.8)cos25° = 26.65 N
μₛ = f / N₃ = 20.7/26.65 = <span class="ans">0.78</span></div>
      <p><b>(d) Tension.</b> By Newton's 3rd law, friction on the 3 kg block is 20.7 N <em>down</em> the ramp.</p>
      <div class="eq">T = f + m₃g sinθ = 20.7 + 12.4 = <span class="ans">33.1 N</span></div>
    </div>
  </details>`,
  },
  {
    id: 'practice', num: '4', title: 'Practice set (new problems, exam style)',
    html: `<p class="lede">Use g = 9.80 m/s² and give 3 significant figures. Write the full method as if it were being marked. Open a solution only after you have a number.</p>

  <div class="problem">
    <div class="card">
      <span class="tag">P1 · Projectile onto a slope</span>
      <p>A ball is thrown horizontally at 12.0 m/s from the top of a long slope that descends at 20.0° below the horizontal. (a) How long is it in the air? (b) How far <em>along the slope</em> does it land? (c) At what angle below the horizontal is it moving when it lands?</p>
    </div>
    <details><summary>Solution P1</summary><div class="inner">
      <p>Origin at the launch point, +y up. The slope is the line y = −x tan20°.</p>
      <div class="eq">x = 12t,   y = −4.9t²
−4.9t² = −(12t)tan20°  →  t = 2(12)tan20°/9.8 = <span class="ans">0.891 s</span>
x = 12(0.891) = 10.70 m  →  along slope = x/cos20° = <span class="ans">11.4 m</span>
vᵧ = −9.8(0.891) = −8.74 m/s, vₓ = 12.0
β = tan⁻¹(8.74/12.0) = <span class="ans">36.1° below horizontal</span></div>
      <p class="src">Check: for a horizontal launch, tanβ = 2 tanθ always holds.</p>
    </div></details>
  </div>

  <div class="problem">
    <div class="card">
      <span class="tag">P2 · Hitting a target (unknown launch speed)</span>
      <p>A ball is launched from ground level at 50.0° above the horizontal. It must hit a mark on a wall 30.0 m away, 8.00 m above the launch height. (a) What launch speed is required? (b) Is the ball rising or falling when it hits? Give v<sub>y</sub> at impact.</p>
    </div>
    <details><summary>Solution P2</summary><div class="inner">
      <p>Eliminate t using x: t = 30/(v cos50°). Substitute into y.</p>
      <div class="eq">8 = 30 tan50° − 4.9(30)²/(v² cos²50°)
8 = 35.75 − 4410/(0.4132 v²)
v² = 4410/(0.4132 × 27.75) = 384.6  →  v = <span class="ans">19.6 m/s</span>
t = 30/(19.61 cos50°) = 2.38 s
vᵧ = 19.61 sin50° − 9.8(2.38) = 15.02 − 23.32 = <span class="ans">−8.30 m/s (falling)</span></div>
    </div></details>
  </div>

  <div class="problem">
    <div class="card">
      <span class="tag">P3 · Wheels, belt and a falling mass (F25 L3 variant)</span>
      <p>Wheel A (r = 4.00 cm) is fixed on the same axle as wheel B (r = 12.0 cm). A belt connects B to wheel C (r = 6.00 cm). A mass hangs from a string wound around A and is released from rest. It descends with constant acceleration 2.00 m/s². (a) Find α<sub>C</sub>. (b) Find ω<sub>A</sub> after the mass has fallen 1.00 m. (c) At that instant, find the radial and tangential acceleration of a point on the rim of C. (d) The mass then hits the floor and C slows uniformly, stopping after 25.0 revolutions. How long does this take?</p>
    </div>
    <details><summary>Solution P3</summary><div class="inner">
      <div class="eq">(a) α_A = 2.00/0.04 = 50 rad/s² = α_B
    belt aₜ = 50(0.12) = 6.00 m/s²   →  α_C = 6.00/0.06 = <span class="ans">100 rad/s²</span>
(b) v = √(2·2·1) = 2.00 m/s   →  ω_A = 2.00/0.04 = <span class="ans">50.0 rad/s</span>
(c) belt speed = ω_B r_B = 50(0.12) = 6.00 m/s  →  ω_C = 6.00/0.06 = 100 rad/s
    aᵣ = ω_C² r_C = (100)²(0.06) = <span class="ans">600 m/s²</span>
    aₜ = α_C r_C = <span class="ans">6.00 m/s²</span>
(d) Δθ = 25(2π) = 157.1 rad;  Δθ = ½(ω₀ + 0)t
    t = 2(157.1)/100 = <span class="ans">3.14 s</span></div>
    </div></details>
  </div>

  <div class="problem">
    <div class="card">
      <span class="tag">P4 · Horizontal push up a rough incline (F25 L4 plus friction)</span>
      <p>An 8.00 kg block sits on a 35.0° incline with μ<sub>k</sub> = 0.250. A <em>horizontal</em> force F pushes it up the incline. (a) What F moves it up at constant speed? What is the normal force? (b) If F = 120 N, what is the acceleration?</p>
    </div>
    <details><summary>Solution P4</summary><div class="inner">
      <p>x up the incline, y perpendicular. F has components F cosθ (up the incline) and F sinθ (into the incline).</p>
      <div class="eq">ΣFᵧ = N − mg cosθ − F sinθ = 0   →  N = mg cosθ + F sinθ
ΣFₓ = F cosθ − mg sinθ − μₖN = ma

(a) a = 0:  F(cosθ − μₖ sinθ) = mg(sinθ + μₖ cosθ)
    F = 78.4(0.5736 + 0.2048)/(0.8192 − 0.1434) = 61.02/0.6758 = <span class="ans">90.3 N</span>
    N = 78.4(0.8192) + 90.3(0.5736) = <span class="ans">116 N</span>   (not 64.2 N!)
(b) N = 64.22 + 120(0.5736) = 133.1 N,  f = 0.25(133.1) = 33.3 N
    8a = 120(0.8192) − 44.97 − 33.3 = 20.1  →  a = <span class="ans">2.51 m/s² up the incline</span></div>
    </div></details>
  </div>

  <div class="problem">
    <div class="card">
      <span class="tag">P5 · Connected masses over a pulley</span>
      <p>Block A (4.00 kg) on a horizontal table with μ<sub>k</sub> = 0.200 is tied by a light string over a frictionless pulley to block B (2.00 kg) hanging freely. (a) Find the acceleration and the tension. (b) What minimum μ<sub>s</sub> would keep the system at rest?</p>
    </div>
    <details><summary>Solution P5</summary><div class="inner">
      <p>Use a separate FBD for each block, with + in the direction of motion (A toward the pulley, B downward).</p>
      <div class="eq">A:  T − μₖ m_A g = m_A a        T − 7.84 = 4a
B:  m_B g − T = m_B a          19.6 − T = 2a
add:  11.76 = 6a   →  a = <span class="ans">1.96 m/s²</span>,  T = 7.84 + 7.84 = <span class="ans">15.7 N</span>
(b) at rest: T = m_B g = 19.6 N ≤ μₛ m_A g   →  μₛ ≥ 19.6/39.2 = <span class="ans">0.500</span></div>
    </div></details>
  </div>

  <div class="problem">
    <div class="card">
      <span class="tag">P6 · Stacked blocks, where to push (F24 L4 idea)</span>
      <p>A 2.00 kg block rests on a 6.00 kg block, which sits on a frictionless floor. μ<sub>s</sub> between the blocks is 0.400. (a) What is the largest horizontal force on the <em>bottom</em> block for which the blocks move together? (b) What is the largest force if it is applied to the <em>top</em> block instead?</p>
    </div>
    <details><summary>Solution P6</summary><div class="inner">
      <p>Find which block is driven only by friction. Its maximum acceleration sets the limit, and the system equation gives F.</p>
      <div class="eq">friction max = μₛ N_between = 0.4(2)(9.8) = 7.84 N
(a) Top block moves only by friction:  a_max = 7.84/2 = 3.92 m/s²
    system: F = (8)(3.92) = <span class="ans">31.4 N</span>
(b) Bottom block moves only by friction:  a_max = 7.84/6 = 1.307 m/s²
    system: F = (8)(1.307) = <span class="ans">10.5 N</span></div>
    </div></details>
  </div>

  <div class="problem">
    <div class="card">
      <span class="tag">P7 · Circular motion with forces</span>
      <p>(a) A car drives over the top of a hill whose cross-section is a circular arc of radius 40.0 m. At what speed is the normal force on the car half its weight? At what speed does it leave the road? (b) A child of mass m on a swing (chain length L) is momentarily at rest at angle θ from the vertical. What is the tension? (F25 MC4)</p>
    </div>
    <details><summary>Solution P7</summary><div class="inner">
      <p>Take + toward the centre of the circle and write <span class="m">ΣF_toward centre = mv²/r</span>.</p>
      <div class="eq">(a) mg − N = mv²/r,  N = mg/2  →  v = √(gr/2) = √196 = <span class="ans">14.0 m/s</span>
    leaves road when N = 0  →  v = √(gr) = <span class="ans">19.8 m/s</span>
(b) v = 0, so aᵣ = v²/L = 0. Only tangential acceleration remains.
    Along the chain: T − mg cosθ = 0  →  T = <span class="ans">mg cosθ</span></div>
    </div></details>
  </div>`,
  },
];

// Exam-room checklist: [id, label html]
export const CHECKLIST = [
  ['c1', 'Calculator is in <b>degree</b> mode for angles in degrees. Switch to radians only for ω, θ and rad-based trig like cos(t).'],
  ['c2', 'For every long answer, state axes and origin, draw the FBD or sketch, then write the symbolic equation <em>before</em> plugging in numbers.'],
  ['c3', 'Carry 4+ digits through the working. Round to 3 sig figs only at the end, with units.'],
  ['c4', 'When a later part depends on an earlier one, use your earlier answer anyway. Follow-through marks are given.'],
  ['c5', 'Sanity check: is the sign sensible? Is N less than mg when something pulls up? Is μ under ~1.5? Is time positive?'],
  ['c6', '"Velocity" means components or magnitude plus direction. "Speed" means magnitude only. Give exactly what\'s asked (F25 L1C wanted three numbers).'],
  ['c7', 'Stuck on a long answer? Write the FBD and ΣF = ma anyway. That alone is often worth a mark.'],
];
