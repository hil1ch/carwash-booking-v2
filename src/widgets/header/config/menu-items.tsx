import { User, Heart } from "lucide-react";
import { ROUTER_PATHS } from "../../../shared/constants";

export const MENU_ITEMS = [
  {
    name: "Избранное",
    path: ROUTER_PATHS.FAVORITE,
    icon: <Heart />,
  },
  { name: "Личный кабинет", path: ROUTER_PATHS.USER, icon: <User /> },
];
