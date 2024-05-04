import { Pos } from '../pos/PosDTO';

export type Store = {
  id: string;
  name?: string;
  pos?: Pos | null;
};
