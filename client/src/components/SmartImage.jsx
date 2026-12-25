import { useState } from 'react';
import * as Icons from 'lucide-react';

// Shows the real product photo (/products/..). If it is missing or fails, shows an icon tile.
const RULES = [
  ['backpack', 'Backpack'], ['bag', 'Briefcase'], ['laptop stand', 'MonitorUp'], ['laptop', 'Laptop'],
  ['smartphone', 'Smartphone'], ['mouse', 'Mouse'], ['keyboard', 'Keyboard'], ['hub', 'Usb'],
  ['headphone', 'Headphones'], ['smartwatch', 'Watch'], ['speaker', 'Speaker'], ['power bank', 'BatteryCharging'],
  ['sunglass', 'Glasses'], ['wallet', 'Wallet'], ['watch', 'Watch'], ['t-shirt', 'Shirt'], ['jacket', 'Shirt'],
  ['sneaker', 'Footprints'], ['shirt', 'Shirt'], ['air fryer', 'CookingPot'], ['mixer', 'Blend'], ['coffee', 'Coffee'],
  ['cookware', 'CookingPot'], ['vacuum', 'Wind'], ['serum', 'Droplets'], ['moisturizer', 'Droplet'],
  ['parfum', 'SprayCan'], ['hair dryer', 'Wind'], ['yoga', 'Activity'], ['running shoes', 'Footprints'],
  ['dumbbell', 'Dumbbell'], ['bottle', 'GlassWater'], ['electronics', 'Cpu'], ['fashion', 'Shirt'],
  ['home & kitchen', 'CookingPot'], ['beauty', 'Sparkles'], ['sports', 'Trophy'], ['accessories', 'Gem'],
];
const GRADIENTS = ['from-sky to-blue-300', 'from-blue-100 to-royal/50', 'from-indigo-100 to-blue-400', 'from-sky to-indigo-300', 'from-blue-50 to-sky'];

export default function SmartImage({ src, alt = '', className = '' }) {
  const [failed, setFailed] = useState(false);
  const local = src && src.startsWith('/') && !failed;
  if (local) {
    return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`bg-gradient-to-br from-sky to-white object-contain p-3 ${className}`} />;
  }
  const name = alt.toLowerCase();
  const rule = RULES.find(([k]) => name.includes(k));
  const Icon = Icons[rule ? rule[1] : 'ShoppingBag'] || Icons.Package;
  const hash = [...name].reduce((h, c) => h + c.charCodeAt(0), 0);
  return (
    <div role="img" aria-label={alt} className={`flex items-center justify-center overflow-hidden bg-gradient-to-br ${GRADIENTS[hash % GRADIENTS.length]} ${className}`}>
      <div className="flex h-1/2 w-1/2 max-h-48 max-w-[12rem] items-center justify-center rounded-full bg-white/70 p-[12%] shadow-inner">
        <Icon className="h-full w-full text-navy" strokeWidth={1.4} />
      </div>
    </div>
  );
}
