export class Advertising {
  constructor() {
    this.enabled = false;
    this.provider = null;
    this.initialize();
  }

  initialize() {
    const slot = document.getElementById("ad-slot-bottom");

    if (!slot) return;

    slot.textContent = "";
    slot.dataset.status = "reserved";
    slot.setAttribute("aria-hidden", "true");
  }

  // Add an approved advertising integration here later.
  // Do not paste advertising scripts into the scientific simulation.
  setProvider(provider) {
    this.provider = provider;
  }

  disable() {
    this.enabled = false;
  }
}
