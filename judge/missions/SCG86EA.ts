// The mission SCG85EA under other rules: things that no rule of the game asks for, but that a mission may. Aircraft and men that cloak, aircraft that see, shells that weaken.

import { Write } from '../made.ts'
import { Write_Shapes } from './expansions.ts'
import { mission } from './SCG85EA.ts'

const made = mission({
  HELI: { Cloakable: 'yes', Sight: 5, Ammo: 6 }, HIND: { Cloakable: 'yes', Sight: 4 }, MIG: { Sight: 5, Cloakable: 'yes' }, TRAN: { Sight: 4 }, YAK: { Sight: 3 },
  V2RL: { Ammo: 3 }, E1: { Cloakable: 'yes' }, C1: { Cloakable: 'yes' }, '3TNK': { Cloakable: 'yes' }, '1TNK': { Invisible: 'yes' }, E3: { Invisible: 'yes' }, JEEP: { Sensors: 'yes' }, DOG: { Sight: 0 },
  '155mm': { Supress: 'yes' }, '120mm': { Supress: 'yes' }, Cannon: { Degenerates: 'yes', Inaccuate: 'yes' }, HeatSeeker: { Degenerates: 'yes' }, HE: { InfDeath: 3 }, AP: { InfDeath: 4 },
  '4TNK': { NoMovingFire: 'yes', Crewed: 'yes' }, '2TNK': { Tracked: 'no', Explodes: 'yes' },
})
Object.assign(made.sections.General!, {
  CurleyShuffle: 'yes', TreeTargeting: 'yes', PlayerScatter: 'yes', PlayerReturnFire: 'yes', PlayerAutoCrush: 'yes', OreExplosive: 'yes', MineAware: 'no', SeparateAircraft: 'yes', MCVUndeploy: 'yes',
  NamedCivilians: 'yes', FireSupress: 5, ChronoKillCargo: 'no', UnitCrateType: 'DTRK', WoodCrate: 'Unit', SilverCrate: 'Explosion', WaterCrate: 'Sonar', CrateMinimum: 20,
})
Write(import.meta.filename, made)
Write_Shapes(process.argv[2]!)
