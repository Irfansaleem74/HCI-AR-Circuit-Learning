/**
 * lessons.js
 * Stores the six structured beginner lessons for the AR Circuit Learning module.
 * Exposed via window.CIRCUIT_LESSONS so the app runs cleanly both locally (file://)
 * and when hosted on GitHub Pages (HTTPS).
 */

window.CIRCUIT_LESSONS = [
  {
    id: 1,
    shortTitle: "Identify Components",
    title: "Lesson 1: Identify Electronic Components",
    summary:
      "Before building a circuit, you need to recognize each part on your desk and understand its basic role.",
    arHint:
      "In Phase 2, pointing your phone at the marker will highlight each component in 3D.",
    components: [
      {
        name: "LED (Light Emitting Diode)",
        description:
          "A small light component that glows when electric current flows through it in the correct direction."
      },
      {
        name: "Resistor",
        description:
          "A small component with colored stripes that limits electric current so the LED does not burn out."
      },
      {
        name: "Breadboard",
        description:
          "A reusable plastic board with small holes connected underneath, allowing you to build circuits without soldering."
      },
      {
        name: "Jumper Wires",
        description:
          "Flexible wires with metal pins at both ends used to connect parts together on the breadboard."
      },
      {
        name: "Low-Voltage Power Source",
        description:
          "A safe DC power source, such as a 3V–5V battery holder or USB power pack, that supplies energy to the circuit."
      }
    ],
    stepsHeading: "What to Check First",
    steps: [
      "Place all five items on a clean, dry table so you can see them clearly.",
      "Notice that the LED has two metal legs of different lengths.",
      "Notice the colored bands around the resistor body.",
      "Keep the power source disconnected while identifying and placing parts."
    ],
    callout: {
      type: "warning",
      title: "Beginner Tip",
      text: "Always assemble your circuit before connecting the power source. This prevents accidental short circuits."
    }
  },
  {
    id: 2,
    shortTitle: "LED Polarity",
    title: "Lesson 2: Understand LED Polarity",
    summary:
      "An LED only works when connected in one direction. This property is called polarity.",
    arHint:
      "In Phase 2, the AR overlay will label the longer (+) anode and shorter (−) cathode legs.",
    stepsHeading: "How to Identify LED Legs",
    steps: [
      "Anode (+): The longer leg of the LED. It must connect toward the positive (+) side of the circuit.",
      "Cathode (−): The shorter leg of the LED. It must connect toward the negative (−) side of the circuit.",
      "Flat edge check: Look closely at the plastic rim at the base of the LED. The side with a flat edge also marks the cathode (−).",
      "Correct orientation: Current must enter through the anode (+) and leave through the cathode (−) for the LED to light up."
    ],
    diagramType: "led-polarity",
    diagramCaption:
      "Diagram: The longer leg is the Anode (+), and the shorter leg near the flat edge is the Cathode (−).",
    callout: {
      type: "warning",
      title: "What Happens If Reversed?",
      text: "If you insert the LED backwards at low voltage, it will simply stay off. Flip it around so the longer leg faces the positive path."
    }
  },
  {
    id: 3,
    shortTitle: "Understand Resistor",
    title: "Lesson 3: Understand the Resistor",
    summary:
      "A resistor protects the LED by controlling how much electric current flows through the circuit.",
    arHint:
      "In Phase 2, the AR view will show current flowing safely through the resistor to the LED.",
    stepsHeading: "Why the Resistor Matters",
    steps: [
      "Why a resistor is needed: Connecting an LED directly to a power source lets too much current flow, which can overheat and damage the LED immediately.",
      "Current limiting: The resistor slows down and limits the electric current to a safe level for the LED.",
      "Choosing the right value: The exact resistor value (measured in ohms, Ω) depends on your power supply voltage and the LED specifications (its forward voltage and safe current).",
      "Direction does not matter: Unlike an LED, a resistor has no polarity—you can connect it in either direction."
    ],
    callout: {
      type: "warning",
      title: "Common Beginner Example",
      text: "For a typical 5V DC supply and a standard red LED, a 220 Ω to 330 Ω resistor is commonly used to limit current safely."
    }
  },
  {
    id: 4,
    shortTitle: "Connect LED & Resistor",
    title: "Lesson 4: Connect the LED and Resistor",
    summary:
      "Now you will place the resistor and LED onto the breadboard in series so current passes through both.",
    arHint:
      "In Phase 2, the AR overlay will show exact breadboard row placements above your marker.",
    stepsHeading: "Breadboard & Circuit Arrangement",
    steps: [
      "Understand breadboard rows: In the main middle area of a breadboard, groups of 5 horizontal holes (for example, A1 to E1) are connected together underneath.",
      "The center gap separates the left side (A–E) from the right side (F–J). Holes across the gap are not connected.",
      "Place the resistor: Insert one leg of the resistor into the positive (+) power rail (or a starting row) and the other leg into row 10 (hole E10).",
      "Connect the LED in series: Insert the LED's longer leg (anode, +) into row 10 (hole D10) so it shares the same connected row as the resistor leg.",
      "Insert the LED's shorter leg (cathode, −) into a different row, such as row 12 (hole D12), so the two LED legs are not shorted together."
    ],
    diagramType: "circuit-layout",
    diagramCaption:
      "Series arrangement: Power (+) → Resistor → LED Anode (+) → LED Cathode (−) → Negative (−) return path.",
    callout: {
      type: "warning",
      title: "Check Your Rows",
      text: "Make sure the two legs of the LED are in DIFFERENT numbered rows. If both legs are in the same 5-hole row, the LED will be bypassed and will not glow."
    }
  },
  {
    id: 5,
    shortTitle: "Connect Power Supply",
    title: "Lesson 5: Connect the Power Supply",
    summary:
      "Complete the circuit loop by connecting a safe, low-voltage DC power supply to your breadboard.",
    arHint:
      "In Phase 2, the AR marker will highlight the red (+) positive and black/blue (−) negative wires.",
    stepsHeading: "Safe Low-Voltage Connections",
    steps: [
      "Use a jumper wire to connect the LED's shorter leg row (row 12) to the negative (−) rail of the breadboard.",
      "Connect the positive (+) wire (usually red) from your low-voltage DC battery pack or 5V USB supply to the positive (+) rail feeding your resistor.",
      "Connect the negative (−) wire (usually black or blue) from your low-voltage DC power supply to the negative (−) rail connected to the LED cathode.",
      "Turn on the battery switch (if your battery holder has one) to complete the circuit."
    ],
    callout: {
      type: "danger",
      title: "Important Electrical Safety Warning",
      text: "Use ONLY a safe, low-voltage DC supply (such as 3V–5V batteries or a regulated 5V USB power source). NEVER connect breadboard circuits to household mains electricity or wall outlets."
    }
  },
  {
    id: 6,
    shortTitle: "Test the Circuit",
    title: "Lesson 6: Test the Circuit",
    summary:
      "Verify every connection, observe the LED, and learn how to troubleshoot if the LED does not light up right away.",
    arHint:
      "In Phase 2, the AR view will provide a final checklist next to your assembled circuit.",
    stepsHeading: "Testing & Troubleshooting Checklist",
    steps: [
      "Confirm the LED lights up: When power is connected, the LED should glow steadily without flickering or getting hot.",
      "If the LED does not light up, disconnect the power source first before adjusting any wires.",
      "Check LED polarity: Verify that the longer leg (anode) connects toward the resistor/positive (+) side and the shorter leg (cathode) connects toward negative (−).",
      "Check breadboard alignment: Confirm that the resistor leg and LED anode share the same connected 5-hole row, and that both LED legs are in separate rows.",
      "Check loose wires and power: Gently press each jumper wire and component leg firmly into the breadboard, and verify your battery pack is charged and switched ON."
    ],
    callout: {
      type: "success",
      title: "Ready to Complete",
      text: "Once your LED glows steadily, click Next to finish the six-step learning module."
    }
  }
];
