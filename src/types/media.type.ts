export type TMedia = {
  id: string;
  createdAt: string;
  entityId: string;
  entityType: string;
  mimeType: string;
  uri: {
    locale: string;
    uri: string;
  }[];
};
