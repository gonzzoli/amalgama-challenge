import { Army } from "./Army";
import { Unit, type UnitType } from "./Unit";
import generateUUID from "./utils";

type CivilizationType = "chinese" | "english" | "bizantyne";

const CivilizationArmyCreationDefaults: Record<
  CivilizationType,
  Record<UnitType, number>
> = {
  chinese: { pikeman: 2, archer: 25, knight: 2 },
  english: { pikeman: 10, archer: 10, knight: 10 },
  bizantyne: { pikeman: 5, archer: 8, knight: 15 },
} as const;

class Civilization {
  readonly id = generateUUID();
  private type: CivilizationType;
  private armies: Army[] = [];

  constructor(type: CivilizationType) {
    this.type = type;
  }

  createArmy() {
    const initialUnits = CivilizationArmyCreationDefaults[this.type];
    const armyUnits: Unit[] = [];

    for (const [unitType, count] of Object.entries(initialUnits))
      for (let i = 0; i < count; i++)
        armyUnits.push(new Unit(unitType as UnitType, this.id));

    const newArmy = new Army(armyUnits, this.id);
    this.armies.push(newArmy);
  }
  
  getArmies() {
    return this.armies;
  }
}
