interface HoldingModalState {
  open: boolean;
  holdingId: string | null;
  coinId: string | null;
}

class UiStore {
  holdingModal = $state<HoldingModalState>({ open: false, holdingId: null, coinId: null });
  alertPrefill = $state<string | null>(null);
  confirmReset = $state(false);

  addHolding(coinId: string | null = null): void {
    this.holdingModal = { open: true, holdingId: null, coinId };
  }

  editHolding(holdingId: string): void {
    this.holdingModal = { open: true, holdingId, coinId: null };
  }

  closeHolding(): void {
    this.holdingModal = { ...this.holdingModal, open: false };
  }
}

export const ui = new UiStore();
