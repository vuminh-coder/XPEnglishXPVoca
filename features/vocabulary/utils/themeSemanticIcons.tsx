import React from "react";
import {
  Cpu,
  Stethoscope,
  Coins,
  Scale,
  TreePine,
  MessageSquare,
  Plane,
  Brain,
  Palette,
  Trophy,
  Users,
  Home,
  Utensils,
  Apple,
  Coffee,
  Briefcase,
  GraduationCap,
  Shirt,
  CloudSun,
  Car,
  Bus,
  Dog,
  Clock,
  Activity,
  Calculator,
  ShieldCheck,
  BookMarked,
  Sparkles,
  Compass,
  Award,
  Target,
  Layers,
} from "lucide-react";

export function getSemanticThemeIcon(
  theme: { id?: string; name?: string; nameEn?: string },
  sizeClass = "w-5 h-5"
) {
  const text = `${theme.name || ""} ${theme.nameEn || ""}`.toLowerCase();

  // 1. Chào hỏi & Giao tiếp (Greetings, Polite Words, Daily Conversation)
  if (
    text.includes("chào hỏi") ||
    text.includes("giao tiếp") ||
    text.includes("greeting") ||
    text.includes("conversation") ||
    text.includes("polite") ||
    text.includes("nói chuyện")
  ) {
    return <MessageSquare className={`${sizeClass} text-brand-text`} />;
  }

  // 2. Công nghệ thông tin & Lập trình (Strict word boundaries to prevent false positives like 'polite' or 'thương mại')
  if (
    text.includes("cntt") ||
    text.includes("lập trình") ||
    text.includes("phần mềm") ||
    text.includes("công nghệ thông tin") ||
    text.includes("computer") ||
    text.includes("software") ||
    /\b(it|ai|tech|coding|developer)\b/i.test(text)
  ) {
    return <Cpu className={`${sizeClass} text-sky-500 dark:text-sky-400`} />;
  }
  if (text.includes("y tế") || text.includes("healthcare") || text.includes("bệnh") || text.includes("dược")) {
    return <Stethoscope className={`${sizeClass} text-rose-500 dark:text-rose-400`} />;
  }
  if (text.includes("tài chính") || text.includes("finance") || text.includes("ngân hàng") || text.includes("tiền") || text.includes("chứng khoán") || text.includes("đầu tư") || text.includes("thu ngân") || text.includes("siêu thị")) {
    return <Coins className={`${sizeClass} text-emerald-600 dark:text-emerald-400`} />;
  }
  if (text.includes("luật") || text.includes("law") || text.includes("pháp") || text.includes("tư pháp")) {
    return <Scale className={`${sizeClass} text-indigo-600 dark:text-indigo-400`} />;
  }
  if (text.includes("môi trường") || text.includes("environment") || text.includes("sinh thái") || text.includes("rừng")) {
    return <TreePine className={`${sizeClass} text-emerald-600 dark:text-emerald-400`} />;
  }
  if (text.includes("marketing") || text.includes("quảng cáo") || text.includes("truyền thông")) {
    return <MessageSquare className={`${sizeClass} text-amber-500 dark:text-amber-400`} />;
  }
  if (text.includes("du lịch") || text.includes("travel") || text.includes("hàng không") || text.includes("sân bay")) {
    return <Plane className={`${sizeClass} text-cyan-500 dark:text-cyan-400`} />;
  }
  if (text.includes("khoa học") || text.includes("science") || text.includes("vũ trụ") || text.includes("nghiên cứu")) {
    return <Brain className={`${sizeClass} text-purple-600 dark:text-purple-400`} />;
  }
  if (text.includes("nghệ thuật") || text.includes("art") || text.includes("thiết kế") || text.includes("màu sắc")) {
    return <Palette className={`${sizeClass} text-pink-500 dark:text-pink-400`} />;
  }
  if (text.includes("thể thao") || text.includes("sports") || text.includes("thi đấu") || text.includes("bóng")) {
    return <Trophy className={`${sizeClass} text-orange-500 dark:text-orange-400`} />;
  }
  if (text.includes("gia đình") || text.includes("family") || text.includes("con người") || text.includes("bạn bè") || text.includes("quan hệ")) {
    return <Users className={`${sizeClass} text-blue-500 dark:text-blue-400`} />;
  }
  if (text.includes("nhà") || text.includes("house") || text.includes("home") || text.includes("nội thất") || text.includes("phòng")) {
    return <Home className={`${sizeClass} text-emerald-600 dark:text-emerald-400`} />;
  }
  if (text.includes("thực phẩm") || text.includes("food") || text.includes("ăn uống") || text.includes("ẩm thực") || text.includes("bánh") || text.includes("nhà hàng") || text.includes("hải sản") || text.includes("món ngon")) {
    return <Utensils className={`${sizeClass} text-rose-500 dark:text-rose-400`} />;
  }
  if (text.includes("hoa quả") || text.includes("fruit") || text.includes("trái cây") || text.includes("cây cối")) {
    return <Apple className={`${sizeClass} text-pink-600 dark:text-pink-400`} />;
  }
  if (text.includes("đồ uống") || text.includes("thức uống") || text.includes("drink") || text.includes("cà phê") || text.includes("coffee") || text.includes("trà") || text.includes("rượu") || text.includes("bar")) {
    return <Coffee className={`${sizeClass} text-amber-700 dark:text-amber-400`} />;
  }
  if (text.includes("nghề") || text.includes("occupation") || text.includes("công việc") || text.includes("work") || text.includes("văn phòng") || text.includes("kinh doanh")) {
    return <Briefcase className={`${sizeClass} text-amber-500 dark:text-amber-400`} />;
  }
  if (text.includes("trường") || text.includes("school") || text.includes("giáo dục") || text.includes("education") || text.includes("học tập")) {
    return <GraduationCap className={`${sizeClass} text-indigo-500 dark:text-indigo-400`} />;
  }
  if (text.includes("quần áo") || text.includes("clothing") || text.includes("thời trang") || text.includes("trang phục") || text.includes("phụ kiện") || text.includes("mỹ phẩm") || text.includes("làm đẹp")) {
    return <Shirt className={`${sizeClass} text-pink-500 dark:text-pink-400`} />;
  }
  if (text.includes("thời tiết") || text.includes("weather") || text.includes("khí hậu") || text.includes("thiên tai")) {
    return <CloudSun className={`${sizeClass} text-sky-400`} />;
  }
  if (text.includes("phương tiện") || text.includes("transport") || text.includes("giao thông") || text.includes("xe") || text.includes("car")) {
    return <Car className={`${sizeClass} text-purple-500 dark:text-purple-400`} />;
  }
  if (text.includes("xe buýt") || text.includes("bus") || text.includes("nhà ga")) {
    return <Bus className={`${sizeClass} text-amber-600 dark:text-amber-400`} />;
  }
  if (text.includes("động vật") || text.includes("animal") || text.includes("thú") || text.includes("sinh vật") || text.includes("côn trùng")) {
    return <Dog className={`${sizeClass} text-teal-500 dark:text-teal-400`} />;
  }
  if (text.includes("thời gian") || text.includes("time") || text.includes("lịch") || text.includes("giờ")) {
    return <Clock className={`${sizeClass} text-rose-500 dark:text-rose-400`} />;
  }
  if (text.includes("cơ thể") || text.includes("body") || text.includes("cảm giác") || text.includes("vận động")) {
    return <Activity className={`${sizeClass} text-emerald-500 dark:text-emerald-400`} />;
  }
  if (text.includes("số") || text.includes("number") || text.includes("đo lường") || text.includes("hình học")) {
    return <Calculator className={`${sizeClass} text-blue-600 dark:text-blue-400`} />;
  }
  if (text.includes("an toàn") || text.includes("safety") || text.includes("cảnh báo") || text.includes("luật lệ")) {
    return <ShieldCheck className={`${sizeClass} text-emerald-500 dark:text-emerald-400`} />;
  }

  const POOL = [
    <BookMarked key="b1" className={`${sizeClass} text-brand-text`} />,
    <Sparkles key="b2" className={`${sizeClass} text-purple-500 dark:text-purple-400`} />,
    <Compass key="b3" className={`${sizeClass} text-amber-500 dark:text-amber-400`} />,
    <Award key="b4" className={`${sizeClass} text-emerald-500 dark:text-emerald-400`} />,
    <Target key="b5" className={`${sizeClass} text-rose-500 dark:text-rose-400`} />,
    <Layers key="b7" className={`${sizeClass} text-indigo-500 dark:text-indigo-400`} />,
  ];

  const sum = (theme.id || "vocab").split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return POOL[sum % POOL.length];
}
