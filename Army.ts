import { Battle } from "./Battle";
import { Unit, UnitsConfig } from "./Unit";
import generateUUID from "./utils";

const ArmyConfig = {
  initialCoins: 1000,
  coinsPerBattleVictory: 100,
  unitsToRemoveOnBattleDefeat: 2,
  unitsToRemoveOnBattleDraw: 1,
} as const;

export class Army {
  readonly id = generateUUID();
  readonly civilizationId: string;
  private coins = ArmyConfig.initialCoins;
  private units: Unit[];
  private battleHistory: Battle[] = [];

  constructor(units: Unit[] = [], civilizationId: string) {
    this.units = units;
    this.civilizationId = civilizationId;
  }

  trainUnit(unit: Unit) {
    // An army should not train a Unit that is not its own
    if (!this.verifyUnitOwnership(unit))
      throw new Error("Unit not owned by this army");

    const unitConfig = unit.getUnitConfig();
    // Check if there's enough coins to train this type of unit
    if (this.coins < unitConfig.trainingCost)
      throw new Error("Not enough coins to train this unit");
    this.coins -= unitConfig.trainingCost;
    unit.train();
  }

  transformUnit(unit: Unit) {
    // An army should not transform a Unit that is not its own
    if (!this.verifyUnitOwnership(unit))
      throw new Error("Unit not owned by this army");

    const unitConfig = unit.getUnitConfig();
    // First check if the unit can be transformed
    if (!unitConfig.transformsInto || !unitConfig.transformationCost)
      throw new Error("Unit cannot be transformed");

    // Check if there's enough coins to transform this type of unit
    if (this.coins < unitConfig.transformationCost)
      throw new Error("Not enough coins to transform this unit");
    this.coins -= unitConfig.transformationCost;
    unit.transform();
  }

  /** Adds 100 coins to the army */
  processBattleVictory() {
    this.coins += ArmyConfig.coinsPerBattleVictory;
  }

  /** Removes the 2 strongest units of the army */
  processBattleDefeat() {
    this.removeStrongestUnits(ArmyConfig.unitsToRemoveOnBattleDefeat);
  }

  /** Removes the strongest unit of the army */
  processBattleDraw() {
    this.removeStrongestUnits(ArmyConfig.unitsToRemoveOnBattleDraw);
  }

  /** Processes the victory, defeat, or draw consequences of a battle
   * and stores the battle in the battle history.
   */
  processBattleResult(battle: Battle, isAttacker: boolean) {
    const battleResult = battle.battleResult;
    switch (battleResult) {
      case "attackerWins":
        isAttacker ? this.processBattleVictory() : this.processBattleDefeat();
        break;
      case "defenderWins":
        isAttacker ? this.processBattleDefeat() : this.processBattleVictory();
        break;
      case "draw":
        this.processBattleDraw();
        break;
    }
    this.battleHistory.push(battle);
  }

  verifyUnitOwnership(unit: Unit) {
    if (unit.armyId !== this.id) return false;
    return true;
  }

  /** Removes the desired number of strongest units of the army.
   * If there are less units than the number to remove, it removes all units.
   */
  private removeStrongestUnits(unitsToRemove: number) {
    if (this.units.length < unitsToRemove) {
      this.units = [];
      return;
    }
    // Mutates the original array, leaving it already sorted
    this.units.sort((a, b) => b.getStrengthPoints() - a.getStrengthPoints());
    this.units.splice(0, unitsToRemove);
  }

  /** Creates a Battle between this army and the targetArmy,
   * and processes the result for each one accordingly.
   */
  attack(targetArmy: Army) {
    // If the attacker has no units, it has nothing to attack with.
    // And if the defender has no units, this assumes the attack can be performed anyways,
    // but there would be no one defending the town or city.
    if (this.units.length === 0)
      throw new Error("Attacker has no units to attack with");

    const battle = new Battle(this, targetArmy);
    this.processBattleResult(battle, true);
    targetArmy.processBattleResult(battle, false);
  }

  /** Returns a copy of the army's units */
  getUnits() {
    return [...this.units];
  }
}
