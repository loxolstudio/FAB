type AssetPointer = {
  url: string;
};

const assetOrigin = import.meta.env["VITE_ASSET_ORIGIN"];

export function getAssetUrl(asset: AssetPointer): string {
  return assetOrigin ? new URL(asset.url, assetOrigin).toString() : asset.url;
}
