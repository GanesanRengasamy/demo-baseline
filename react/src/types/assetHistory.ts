export interface AssetHistoryEvent {
  id: string;
  assetId: string;
  assetName: string;
  event: string;
  /** ISO 8601 string in UTC. */
  date: string;
  user: string;
  location: string;
  note: string;
}
