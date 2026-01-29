import generateUUID from "./utils";

export type UnitType = "pikeman" | "archer" | "knight";

export const UnitsConfig: Record<
  UnitType,
  {
    initialStrength: number;
    trainingCost: number;
    trainingStrengthIncrease: number;
    transformsInto: UnitType | null;
    transformationCost: number | null;
  }
> = {
  pikeman: {
    initialStrength: 5,
    trainingStrengthIncrease: 3,
    trainingCost: 10,
    transformsInto: "archer",
    transformationCost: 30,
  },
  archer: {
    initialStrength: 10,
    trainingStrengthIncrease: 7,
    trainingCost: 20,
    transformsInto: "knight",
    transformationCost: 40,
  },
  knight: {
    initialStrength: 20,
    trainingStrengthIncrease: 10,
    trainingCost: 30,
    transformsInto: null,
    transformationCost: null,
  },
} as const;

/** Unit of an army. */
export class Unit {
  readonly id: string = generateUUID();
  readonly armyId: string;
  // I assume it is "born" when instantiated
  readonly dateOfBirth: Date = new Date();
  private type: UnitType;
  private strengthPoints: number;

  constructor(type: UnitType, armyId: string) {
    this.type = type;
    this.armyId = armyId;
    this.strengthPoints = this.getUnitConfig().initialStrength;
  }

  getAgeInYears() {
    const today = new Date();

    // Calculate the year difference
    let age = today.getFullYear() - this.dateOfBirth.getFullYear();
    // We check the month difference to see if this year the unit has already had its birthday
    const monthDifference = today.getMonth() - this.dateOfBirth.getMonth();

    // If the current month is less than the birth month,
    // or if it's the same month but the date hasn't occurred yet, we subtract one year to adjust
    if (
      monthDifference < 0 ||
      (monthDifference === 0 && today.getDate() < this.dateOfBirth.getDate())
    ) {
      age--;
    }

    return age;
  }

  /** Increases the strength points of the unit by the amount
   * defined in the UnitsConfig constant for its type.
   */
  train() {
    this.strengthPoints += this.getUnitConfig().trainingStrengthIncrease;
  }

  /** Transforms a unit into it's next type. This assumes that the
   * points accumulated by training are lost when transforming,
   * since training as an archer does not help for a knight for example. */
  transform() {
    const newType = this.getUnitConfig().transformsInto;
    if (newType) {
      this.type = newType;
      this.strengthPoints = this.getUnitConfig().initialStrength;
    }
  }

  /** Returns the configuration for this unit's type */
  getUnitConfig() {
    return UnitsConfig[this.type];
  }

  getType() {
    return this.type;
  }
  getStrengthPoints() {
    return this.strengthPoints;
  }
}
