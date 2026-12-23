export type ProductCategory =
  | 'laptops'
  | 'macbooks'
  | 'desktops'
  | 'monitors'
  | 'projectors'
  | 'printers'
  | 'scanners'
  | 'cameras'
  | 'microphones'
  | 'routers'
  | 'tablets'
  | 'keyboards'
  | 'headphones'
  | 'webcams'
  | 'ups_power'
  | 'vr_headsets';

export type GearCategory =
  | ProductCategory
  | 'networking'
  | 'audio_video'
  | 'accessories'
  | 'other';

export type GearCondition = 'a' | 'b' | 'c';

export type GearStatus = 'available' | 'reserved' | 'rented' | 'sold' | 'unlisted';

export interface GearItem {
  id: string;
  ownerId: string;
  category: GearCategory;
  name: string;
  brand: string | null;
  model: string | null;
  description: string;
  specifications: Record<string, string | number | boolean> | null;
  condition: GearCondition;
  serialNumber: string | null;
  replacementValue: number;
  includedComponents: string[] | null;
  status: GearStatus;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export type GearItemCreateInput = Pick<
  GearItem,
  'category' | 'name' | 'description' | 'condition' | 'replacementValue'
> &
  Partial<
    Pick<
      GearItem,
      'brand' | 'model' | 'specifications' | 'serialNumber' | 'includedComponents'
    >
  >;

export type GearItemUpdateInput = Partial<
  Pick<
    GearItem,
    | 'category'
    | 'name'
    | 'brand'
    | 'model'
    | 'description'
    | 'specifications'
    | 'condition'
    | 'serialNumber'
    | 'replacementValue'
    | 'includedComponents'
    | 'status'
  >
>;
