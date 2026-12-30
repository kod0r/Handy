import React from "react";
import { useTranslation } from "react-i18next";
import { ToggleSwitch } from "../ui/ToggleSwitch";
import { useSettings } from "../../hooks/useSettings";
import { applySquareCorners } from "@/lib/utils/theme";

interface SquareCornersProps {
  descriptionMode?: "inline" | "tooltip";
  grouped?: boolean;
}

export const SquareCorners: React.FC<SquareCornersProps> = React.memo(
  ({ descriptionMode = "tooltip", grouped = false }) => {
    const { t } = useTranslation();
    const { squareCornersEnabled, updateSetting, isUpdating } = useSettings();

    const enabled = squareCornersEnabled;

    const handleChange = (enabled: boolean) => {
      applySquareCorners(enabled);
      updateSetting("square_corners", enabled);
    };

    return (
      <ToggleSwitch
        checked={enabled}
        onChange={handleChange}
        isUpdating={isUpdating("square_corners")}
        label={t("settings.advanced.squareCorners.label")}
        description={t("settings.advanced.squareCorners.description")}
        descriptionMode={descriptionMode}
        grouped={grouped}
      />
    );
  },
);
