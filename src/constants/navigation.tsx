import { ReactNode } from "react";
import { Feather } from "@expo/vector-icons";

type NavItem = {
  label: string;
  path: string;
  icon: ReactNode;
};

export const navItems: NavItem[] = [
  { label: "홈", path: "/", icon: <Feather name="home" size={20} color="#1f2937" /> },
  { label: "재무분석", path: "/analysis", icon: <Feather name="pie-chart" size={20} color="#1f2937" /> },
  { label: "가계부", path: "/ledger", icon: <Feather name="book-open" size={20} color="#1f2937" /> },
  { label: "마이", path: "/mypage", icon: <Feather name="user" size={20} color="#1f2937" /> },
];
