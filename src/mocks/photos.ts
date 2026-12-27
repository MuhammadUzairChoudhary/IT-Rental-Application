/**
 * The sample listings' photos, packed into the app so that running on sample data
 * needs no other website. Stock photos from Unsplash, keyed by their Unsplash id.
 */
import { Image } from 'react-native';

const PHOTOS: Record<string, unknown> = {
  '1478720568477-152d9b164e26': require('../../assets/sample-photos/1478720568477-152d9b164e26.jpg'),
  '1496181133206-80ce9b88a853': require('../../assets/sample-photos/1496181133206-80ce9b88a853.jpg'),
  '1517336714731-489689fd1ca8': require('../../assets/sample-photos/1517336714731-489689fd1ca8.jpg'),
  '1527864550417-7fd91fc51a46': require('../../assets/sample-photos/1527864550417-7fd91fc51a46.jpg'),
  '1535016120720-40c646be5580': require('../../assets/sample-photos/1535016120720-40c646be5580.jpg'),
  '1586210579191-33b45e38fa2c': require('../../assets/sample-photos/1586210579191-33b45e38fa2c.jpg'),
  '1587831990711-23ca6441447b': require('../../assets/sample-photos/1587831990711-23ca6441447b.jpg'),
  '1588872657578-7efd1f1555ed': require('../../assets/sample-photos/1588872657578-7efd1f1555ed.jpg'),
  '1593640408182-31c70c8268f5': require('../../assets/sample-photos/1593640408182-31c70c8268f5.jpg'),
  '1606904825846-647eb07f5be2': require('../../assets/sample-photos/1606904825846-647eb07f5be2.jpg'),
  '1608043152269-423dbba4e7e1': require('../../assets/sample-photos/1608043152269-423dbba4e7e1.jpg'),
  '1612815154858-60aa4c59eaa6': require('../../assets/sample-photos/1612815154858-60aa4c59eaa6.jpg'),
  '1615663245857-ac93bb7c39e7': require('../../assets/sample-photos/1615663245857-ac93bb7c39e7.jpg'),
};

// Sample photos that are not packed show another picture of the same kind of item.
const STAND_INS: Record<string, string> = {
  '1541807084-5c52b6b3adef': '1517336714731-489689fd1ca8',
  '1544197150-b99a580bb7a8': '1606904825846-647eb07f5be2',
  '1545454675-3531b543be5d': '1608043152269-423dbba4e7e1',
  '1547082299-de196ea013d6': '1593640408182-31c70c8268f5',
};

/** The packed copy of a sample photo's address; any other address is returned as it is. */
export function packedPhoto(url: string): string {
  const id = /photo-([0-9]+-[0-9a-f]+)/.exec(url)?.[1];
  const file = id ? PHOTOS[STAND_INS[id] ?? id] : undefined;
  if (!file) return url;
  // A number on a phone, an object or address on the web.
  if (typeof file === 'number') return Image.resolveAssetSource?.(file)?.uri ?? url;
  return typeof file === 'string' ? file : ((file as { uri?: string }).uri ?? url);
}
