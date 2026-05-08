export type CpuDecision =
  | {
      type: 'select-and-bank';
      selectedDieIds: string[];
      reason: string;
    }
  | {
      type: 'select-and-roll';
      selectedDieIds: string[];
      reason: string;
    };

export type CpuActionDecision =
  | {
      type: 'bank';
      reason: string;
    }
  | {
      type: 'roll';
      reason: string;
    }
  | {
      type: 'wait';
      reason: string;
    };
