const MISSIONS = [
  {
    title: "THE GRAVITY QUESTION",
    description: "Find the planet with the strongest surface gravity among the eight planets.",
    answer: "Jupiter",
    explanation: "Jupiter has the strongest surface gravity of the eight planets, approximately 24.79 m/s²."
  },
  {
    title: "THE DISTANT WORLD",
    description: "Which planet takes the longest time to complete one orbit around the Sun?",
    answer: "Neptune",
    explanation: "Neptune takes approximately 165 Earth years to complete one orbit."
  },
  {
    title: "THE RINGED GIANT",
    description: "Which planet is particularly famous for its spectacular ring system?",
    answer: "Saturn",
    explanation: "Saturn's rings are made primarily of countless pieces of ice and rocky material."
  },
  {
    title: "THE EXTREME GREENHOUSE",
    description: "Which planet has the hottest average surface temperature?",
    answer: "Venus",
    explanation: "Venus is hotter than Mercury because its thick atmosphere traps heat through an intense greenhouse effect."
  }
];

export class Missions {
  constructor(notify) {
    this.notify = notify;
    this.render();
  }

  render() {
    const container = document.getElementById("mission-list");

    container.innerHTML = MISSIONS.map((mission, index) => `
      <div class="mission-card">
        <div class="small-label">DISCOVERY ${String(index + 1).padStart(2, "0")}</div>
        <strong>${mission.title}</strong>
        <p>${mission.description}</p>
        <button data-mission="${index}">INVESTIGATE</button>
        <div class="mission-answer hidden" id="mission-answer-${index}">
          <p><strong>Answer: ${mission.answer}</strong></p>
          <p>${mission.explanation}</p>
        </div>
      </div>
    `).join("");

    container.querySelectorAll("[data-mission]").forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.mission);
        const answer = document.getElementById(`mission-answer-${index}`);

        answer.classList.toggle("hidden");
        button.textContent = answer.classList.contains("hidden")
          ? "INVESTIGATE"
          : "HIDE EXPLANATION";
      });
    });
  }
}
