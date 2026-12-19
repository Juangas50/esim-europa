import {
  Airplane, Bell, BookOpen, BookmarkSimple, Buildings, Cake, CalendarBlank,
  CellSignalFull, ChartBar, ChatCircle, Check, CheckCircle, ClipboardText,
  Coins, CreditCard, Envelope, Eye, EyeSlash, FileText, Globe, Hourglass,
  Laptop, Lightning, LinkSimple, List, Lock, LockOpen, MagnifyingGlass, Package,
  PencilSimple, Plus, Question, Receipt, ShieldCheck, Tag, Ticket, User, Users,
  Warning, Wrench, X, XCircle, DeviceMobile, AndroidLogo, Phone, Heart, SquaresFour,
  TrendUp, CurrencyDollar, Clock, Info,
} from "@phosphor-icons/react/ssr";

/**
 * Sustituye a los emojis en la UI: Brandbook V2 prohíbe emojis como iconos.
 * Mantiene el dato original (la cadena emoji) y lo dibuja como icono de trazo
 * que hereda el color del texto (`currentColor`).
 */
type PhosphorIcon = typeof Check;

const MAP: Record<string, PhosphorIcon> = {
  "🔍": MagnifyingGlass, "🧾": Receipt, "🙈": EyeSlash, "👁️": Eye, "👁": Eye,
  "📱": DeviceMobile, "📲": DeviceMobile, "🤖": AndroidLogo, "🌍": Globe, "🌎": Globe,
  "📊": ChartBar, "📅": CalendarBlank, "✓": Check, "✗": X, "✕": X, "❌": XCircle,
  "💬": ChatCircle, "📖": BookOpen, "❓": Question, "💰": Coins, "📋": ClipboardText,
  "🎫": Ticket, "🔓": LockOpen, "🔒": Lock, "📧": Envelope, "✉️": Envelope, "✉": Envelope,
  "🔗": LinkSimple, "📦": Package, "✅": CheckCircle, "⚡": Lightning, "🔧": Wrench,
  "✈️": Airplane, "✈": Airplane, "📡": CellSignalFull, "⚠️": Warning, "⚠": Warning,
  "🔔": Bell, "💻": Laptop, "🏢": Buildings, "🔖": BookmarkSimple, "👤": User,
  "💳": CreditCard, "🏷": Tag, "🏷️": Tag, "👥": Users, "📄": FileText, "🎂": Cake,
  "➕": Plus, "✏️": PencilSimple, "✏": PencilSimple, "☰": List, "⏳": Hourglass,
  "▦": SquaresFour, "📈": TrendUp, "💵": CurrencyDollar, "⏰": Clock, "ℹ": Info, "ℹ️": Info, "📞": Phone, "🛡️": ShieldCheck, "♥": Heart,
};

interface GlyphProps {
  /** Emoji heredado del dato original (p. ej. "📦"). */
  e: string;
  size?: number;
  weight?: "regular" | "bold" | "fill";
  className?: string;
}

export default function Glyph({ e, size = 18, weight = "regular", className }: GlyphProps) {
  const Cmp = MAP[e.trim()];
  if (!Cmp) return null;
  return <Cmp size={size} weight={weight} className={className} aria-hidden />;
}
