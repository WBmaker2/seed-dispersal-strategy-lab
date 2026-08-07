export type DispersalMode = 'wind' | 'water' | 'animal' | 'pod'

export type Habitat = 'windPlain' | 'waterEdge' | 'animalTrail' | 'podGarden'

export type SeedCard = {
  id: string
  name: string
  mode: DispersalMode
  shapeClues: string[]
  habitat: Habitat
  description: string
}

export type DispersalCondition = {
  windStrength: 'none' | 'gentle' | 'strong'
  windDirection: 'left' | 'right' | 'upwind'
  waterFlow: 'none' | 'slow' | 'fast'
  animalPath: 'short' | 'medium' | 'long'
  podElasticity: 'low' | 'medium' | 'high'
  obstacleLevel: 'none' | 'some'
}

export type Distribution =
  | 'cluster'
  | 'directional'
  | 'wide'
  | 'pathway'
  | 'multiPoint'

export type DispersalResult = {
  seedId: string
  conditionKey: string
  meanDistanceUnits: number
  maxDistanceUnits: number
  distribution: Distribution
  landingZones: string[]
  explanation: string
}

export type DispersalMission =
  | {
      id: string
      title: string
      kind: 'dispersal'
      seedIds: string[]
      fixedConditions: Partial<DispersalCondition>
      variableKey: keyof DispersalCondition
      acceptedComparisons: string[]
      evidencePrompts: string[]
    }
  | {
      id: string
      title: string
      kind: 'strategy'
      seedIds: string[]
      fixedConditions: Partial<DispersalCondition>
      strategyGoal: string
      acceptedComparisons: string[]
      evidencePrompts: string[]
    }
