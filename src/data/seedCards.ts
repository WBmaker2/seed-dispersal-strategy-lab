import type { SeedCard } from '../types/dispersal'

export const seedCards: SeedCard[] = [
  {
    id: 'fluffy',
    name: '솜털 씨앗',
    mode: 'wind',
    habitat: 'windPlain',
    shapeClues: [
      '가볍고 솜털처럼 부드러워요',
      '바람이 불면 멀리 날아갈 것 같아요',
    ],
    description:
      '가벼운 솜털이 달려 있어 바람을 타고 날아가는 씨앗이에요. 탁 트인 들판에서 멀리 퍼질 수 있어요.',
  },
  {
    id: 'waterPouch',
    name: '물주머니 씨앗',
    mode: 'water',
    habitat: 'waterEdge',
    shapeClues: [
      '속에 공기가 들어 있는 주머니 같아요',
      '물에 띄우면 잘 떠다닐 것 같아요',
    ],
    description:
      '공기 주머니가 있어 물에 잘 떠요. 시냇물이나 강물을 따라 아래로 흘러가며 퍼질 수 있어요.',
  },
  {
    id: 'hook',
    name: '갈고리 씨앗',
    mode: 'animal',
    habitat: 'animalTrail',
    shapeClues: [
      '작고 뾰족한 갈고리가 달려 있어요',
      '옷이나 털에 잘 붙을 것 같아요',
    ],
    description:
      '갈고리 모양이라 동물 털이나 옷에 잘 붙어요. 동물이 지나다니는 길을 따라 멀리 옮겨질 수 있어요.',
  },
  {
    id: 'popPod',
    name: '톡꼬투리 씨앗',
    mode: 'pod',
    habitat: 'podGarden',
    shapeClues: [
      '탄력 있는 꼬투리 안에 들어 있어요',
      '꼬투리가 톡 열리면 씨앗이 튕겨 나갈 것 같아요',
    ],
    description:
      '탄력 있는 꼬투리가 톡 열리며 씨앗을 튕겨 보내요. 정원 근처에서 여러 방향으로 퍼질 수 있어요.',
  },
]
