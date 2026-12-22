import {
  Boxes,
  Building2,
  ClipboardCheck,
  FileCheck,
  Factory,
  GlassWater,
  Handshake,
  MapPin,
  MessageCircle,
  Package,
  PackageCheck,
  Route,
  Scale,
  Store,
  Target,
  Truck,
  Warehouse,
  Wheat,
  type LucideIcon,
} from 'lucide-react';
import type { FeatureIconName } from '@/config/siteContent';

// Maps the icon names stored in siteContent.ts to Lucide components. The names
// live in siteContent so the server can import that file without loading React.
const ICONS: Record<FeatureIconName, LucideIcon> = {
  Store,
  Factory,
  Truck,
  Package,
  GlassWater,
  Building2,
  Boxes,
  Wheat,
  Route,
  Warehouse,
  Scale,
  FileCheck,
  MessageCircle,
  Handshake,
  Target,
  MapPin,
  ClipboardCheck,
  PackageCheck,
};

export function FeatureIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: FeatureIconName;
  className?: string;
}) {
  const Icon = ICONS[name];
  return <Icon aria-hidden="true" focusable="false" strokeWidth={1.75} className={className} />;
}
