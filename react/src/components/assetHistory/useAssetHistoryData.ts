import rows from '../../data/asset-history.json';
import type { AssetHistoryEvent } from '../../types/assetHistory';

const ROWS = rows as AssetHistoryEvent[];

export function useAssetHistoryData(): AssetHistoryEvent[] {
  return ROWS;
}

export default useAssetHistoryData;
