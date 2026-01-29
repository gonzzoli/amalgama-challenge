import type { Army } from "./Army";
import { Unit, type UnitType } from "./Unit";

export type BattleResult = "attackerWins" | "defenderWins" | "draw";

// ids are stored to be able to know which armies and units fought and retrieve them if needed
type UnitSnapshot = {
  id: string;
  type: UnitType;
  strengthPoints: number;
  dateOfBirth: Date;
};
type ArmySnapshot = {
  id: string;
  units: UnitSnapshot[];
  totalStrength: number;
};
/** Battle between two armies. Apart from calculating the result,
 * it stores a snapshot of the armies at the moment of battle.
 */
export class Battle {
  readonly attacker: ArmySnapshot;
  readonly defender: ArmySnapshot;
  readonly battleResult: BattleResult;
  readonly date: Date = new Date();

  // Everything is calculated at the moment of creation
  // because a Battle has no interaction or purpose after being created
  constructor(attackerArmy: Army, defenderArmy: Army) {
    this.attacker = {
      id: attackerArmy.id,
      units: attackerArmy.getUnits().map((unit) => ({
        id: unit.id,
        type: unit.getType(),
        strengthPoints: unit.getStrengthPoints(),
        dateOfBirth: unit.dateOfBirth,
      })),
      totalStrength: this.calculateStrength(attackerArmy.getUnits()),
    };

    this.defender = {
      id: defenderArmy.id,
      units: defenderArmy.getUnits().map((unit) => ({
        id: unit.id,
        type: unit.getType(),
        strengthPoints: unit.getStrengthPoints(),
        dateOfBirth: unit.dateOfBirth,
      })),
      totalStrength: this.calculateStrength(defenderArmy.getUnits()),
    };

    this.battleResult =
      this.attacker.totalStrength > this.defender.totalStrength
        ? "attackerWins"
        : this.attacker.totalStrength < this.defender.totalStrength
          ? "defenderWins"
          : "draw";
  }

  private calculateStrength(units: Unit[]) {
    return units.reduce((sum, unit) => sum + unit.getStrengthPoints(), 0);
  }
}
