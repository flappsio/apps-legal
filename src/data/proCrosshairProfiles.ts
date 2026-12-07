export interface ProLineGroup {
  show: boolean;
  opacity: number;
  length: number;
  thickness: number;
  offset: number;
}

export interface ProCrosshairProfile {
  id: string;
  name: string;
  region: "tr" | "global";
  color: string;
  outline: boolean;
  outlineOpacity: number;
  outlineThickness: number;
  centerDot: boolean;
  centerDotOpacity: number;
  centerDotThickness: number;
  inner: ProLineGroup;
  outer: ProLineGroup;
}

/**
 * Exact 8-color Valorant-style palette from Crossio Android (kColors).
 */
export const PRO_CROSSHAIR_COLORS: { hex: string; label: string }[] = [
  { hex: "#FFFFFF", label: "White" },
  { hex: "#00FF00", label: "Green" },
  { hex: "#7FFF00", label: "Yellow Green" },
  { hex: "#DFFF00", label: "Green Yellow" },
  { hex: "#FFFF00", label: "Yellow" },
  { hex: "#00FFFF", label: "Cyan" },
  { hex: "#FF00FF", label: "Pink" },
  { hex: "#FF0000", label: "Red" },
];

/**
 * Renders a ProCrosshairProfile onto a 2D canvas using the exact geometry of
 * Android CrossPainter (cross_painter.dart): 4 rotated inner/outer rects,
 * square center dot, and outer black outline border.
 */
export function drawProCrosshairOnCanvas(
  ctx: CanvasRenderingContext2D,
  profile: ProCrosshairProfile,
  canvasSize: number,
): void {
  const cx = canvasSize / 2;
  const cy = canvasSize / 2;
  // Scale so a full-size crosshair fills comfortably inside 512x512 without clipping
  const scale = canvasSize / 96;

  const drawOutlinedRect = (
    x: number,
    y: number,
    w: number,
    h: number,
    fillOpacity: number,
  ) => {
    if (profile.outline && profile.outlineThickness > 0) {
      const ot = profile.outlineThickness * scale;
      ctx.save();
      ctx.globalAlpha = profile.outlineOpacity;
      ctx.fillStyle = "#000000";
      ctx.fillRect(x - ot, y - ot, w + ot * 2, h + ot * 2);
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = fillOpacity;
    ctx.fillStyle = profile.color;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  };

  const drawArmGroup = (group: ProLineGroup) => {
    if (!group.show || group.length <= 0 || group.thickness <= 0) return;
    const len = group.length * scale;
    const thick = group.thickness * scale;
    const dist = group.offset * scale;
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 4; i++) {
      drawOutlinedRect(-(dist + len), -thick / 2, len, thick, group.opacity);
      ctx.rotate(Math.PI / 2);
    }
    ctx.restore();
  };

  drawArmGroup(profile.inner);

  if (profile.centerDot && profile.centerDotThickness > 0) {
    const dotSize = profile.centerDotThickness * scale;
    drawOutlinedRect(cx - dotSize / 2, cy - dotSize / 2, dotSize, dotSize, profile.centerDotOpacity);
  }

  drawArmGroup(profile.outer);
}

export async function exportProProfilePng(
  profile: ProCrosshairProfile,
  size = 512,
): Promise<void> {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");
  drawProCrosshairOnCanvas(ctx, profile, size);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Failed to encode PNG");

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `crossio-${profile.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const PRO_CROSSHAIR_PROFILES: ProCrosshairProfile[] = [
  {
    "id": "pro-0-cned",
    "name": "CNED",
    "region": "tr",
    "color": "#00FFFF",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 4.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-1-cned2",
    "name": "CNED2",
    "region": "tr",
    "color": "#FFFFFF",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 5.0,
      "thickness": 2.0,
      "offset": 0.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-2-wtcn",
    "name": "WTCN",
    "region": "tr",
    "color": "#00FF00",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": false,
      "opacity": 0.8,
      "length": 6.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": true,
      "opacity": 1.0,
      "length": 4.0,
      "thickness": 1.0,
      "offset": 2.0
    }
  },
  {
    "id": "pro-3-mithrain",
    "name": "MITHRAIN",
    "region": "tr",
    "color": "#FF0000",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 6.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-4-aimdll",
    "name": "AIMDLL",
    "region": "tr",
    "color": "#00FF00",
    "outline": true,
    "outlineOpacity": 1.0,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 4.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-5-unlost",
    "name": "UNLOST",
    "region": "tr",
    "color": "#00FF00",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 5.0,
      "thickness": 1.0,
      "offset": 2.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-6-alptv",
    "name": "ALPTV",
    "region": "tr",
    "color": "#00FFFF",
    "outline": false,
    "outlineOpacity": 1.0,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 5.0,
      "thickness": 2.0,
      "offset": 2.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-7-aslanm4shadow",
    "name": "ASLANM4SHADOW",
    "region": "tr",
    "color": "#FFFFFF",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 4.0,
      "thickness": 2.0,
      "offset": 2.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-8-legoo",
    "name": "LEGOO",
    "region": "tr",
    "color": "#00FF00",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 8.0,
      "thickness": 2.0,
      "offset": 4.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-9-russ",
    "name": "RUSS",
    "region": "tr",
    "color": "#FFFFFF",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 4.0,
      "thickness": 2.0,
      "offset": 0.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-10-kero",
    "name": "KERO",
    "region": "tr",
    "color": "#FFFFFF",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 4.0,
      "thickness": 1.0,
      "offset": 1.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-11-iroh",
    "name": "IROH",
    "region": "tr",
    "color": "#FFFFFF",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 4.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-12-brasco",
    "name": "BRASCO",
    "region": "tr",
    "color": "#FFFFFF",
    "outline": true,
    "outlineOpacity": 1.0,
    "outlineThickness": 1.0,
    "centerDot": true,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 4.0,
      "thickness": 2.0,
      "offset": 2.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-13-qw1",
    "name": "QW1",
    "region": "tr",
    "color": "#FFFFFF",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 2.0,
      "thickness": 1.0,
      "offset": 1.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-14-e5n",
    "name": "E5N",
    "region": "tr",
    "color": "#FFFFFF",
    "outline": true,
    "outlineOpacity": 1.0,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 5.0,
      "thickness": 1.0,
      "offset": 3.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-15-mavera",
    "name": "MAVERA",
    "region": "tr",
    "color": "#FFFF00",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 3.0,
      "thickness": 2.0,
      "offset": 1.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-16-nisay",
    "name": "NISAY",
    "region": "tr",
    "color": "#FFFFFF",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 5.0,
      "thickness": 2.0,
      "offset": 0.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-17-paura",
    "name": "PAURA",
    "region": "tr",
    "color": "#00FFFF",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 6.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-18-tenz",
    "name": "TENZ",
    "region": "global",
    "color": "#00FF00",
    "outline": true,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 4.0,
      "thickness": 2.0,
      "offset": 2.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-19-asuna",
    "name": "ASUNA",
    "region": "global",
    "color": "#FFFFFF",
    "outline": true,
    "outlineOpacity": 1.0,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 2.0,
      "thickness": 1.0,
      "offset": 3.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-20-hiko",
    "name": "HIKO",
    "region": "global",
    "color": "#00FF00",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": true,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 1.83,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 3.0,
      "thickness": 2.0,
      "offset": 5.0
    },
    "outer": {
      "show": true,
      "opacity": 1.0,
      "length": 5.0,
      "thickness": 2.0,
      "offset": 4.0
    }
  },
  {
    "id": "pro-21-aceu",
    "name": "ACEU",
    "region": "global",
    "color": "#00FF00",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 3.0,
      "thickness": 1.0,
      "offset": 1.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-22-alorante",
    "name": "ALORANTE",
    "region": "global",
    "color": "#FF0000",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": true,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": false,
      "opacity": 0.8,
      "length": 6.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-23-ange1",
    "name": "ANGE1",
    "region": "global",
    "color": "#FF0000",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 4.0,
      "thickness": 2.0,
      "offset": 0.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-24-autimatic",
    "name": "AUTIMATIC",
    "region": "global",
    "color": "#00FF00",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 4.0,
      "thickness": 2.0,
      "offset": 4.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-25-avova",
    "name": "AVOVA",
    "region": "global",
    "color": "#00FFFF",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 4.0,
      "thickness": 2.0,
      "offset": 2.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-26-azk",
    "name": "AZK",
    "region": "global",
    "color": "#00FF00",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 4.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-27-brax",
    "name": "BRAX",
    "region": "global",
    "color": "#FFFFFF",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 6.0,
      "thickness": 2.0,
      "offset": 7.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-28-rip",
    "name": "RIP",
    "region": "global",
    "color": "#00FFFF",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 0.8,
      "length": 4.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": false,
      "opacity": 0.0,
      "length": 3.0,
      "thickness": 3.0,
      "offset": 2.0
    }
  },
  {
    "id": "pro-29-skadoodle",
    "name": "SKADOODLE",
    "region": "global",
    "color": "#00FF00",
    "outline": false,
    "outlineOpacity": 1.0,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 6.0,
    "inner": {
      "show": false,
      "opacity": 0.8,
      "length": 6.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": true,
      "opacity": 1.0,
      "length": 5.0,
      "thickness": 1.0,
      "offset": 4.0
    }
  },
  {
    "id": "pro-30-crashies",
    "name": "CRASHIES",
    "region": "global",
    "color": "#00FF00",
    "outline": true,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 4.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-31-curry",
    "name": "CURRY",
    "region": "global",
    "color": "#00FF00",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 4.0,
      "thickness": 2.0,
      "offset": 2.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-32-dapr",
    "name": "DAPR",
    "region": "global",
    "color": "#00FF00",
    "outline": true,
    "outlineOpacity": 1.0,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 3.0,
      "thickness": 2.0,
      "offset": 5.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-33-derke",
    "name": "DERKE",
    "region": "global",
    "color": "#FFFFFF",
    "outline": true,
    "outlineOpacity": 1.0,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": false,
      "opacity": 0.8,
      "length": 6.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": true,
      "opacity": 1.0,
      "length": 2.0,
      "thickness": 4.0,
      "offset": 3.0
    }
  },
  {
    "id": "pro-34-dimasick",
    "name": "DIMASICK",
    "region": "global",
    "color": "#00FF00",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": true,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 3.0,
      "thickness": 2.0,
      "offset": 2.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-35-dizzy",
    "name": "DIZZY",
    "region": "global",
    "color": "#FF0000",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 0.8,
      "length": 6.0,
      "thickness": 2.0,
      "offset": 0.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-36-doma",
    "name": "DOMA",
    "region": "global",
    "color": "#00FFFF",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 4.0,
      "thickness": 2.0,
      "offset": 2.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-37-ec1s",
    "name": "EC1S",
    "region": "global",
    "color": "#00FF00",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 5.0,
      "thickness": 2.0,
      "offset": 1.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-38-ethan",
    "name": "ETHAN",
    "region": "global",
    "color": "#FFFFFF",
    "outline": true,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 0.5,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-39-jamppi",
    "name": "JAMPPI",
    "region": "global",
    "color": "#00FF00",
    "outline": true,
    "outlineOpacity": 1.0,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 0.5,
      "length": 2.0,
      "thickness": 1.0,
      "offset": 4.0
    },
    "outer": {
      "show": true,
      "opacity": 1.0,
      "length": 2.0,
      "thickness": 3.0,
      "offset": 7.0
    }
  },
  {
    "id": "pro-40-koldamenta",
    "name": "KOLDAMENTA",
    "region": "global",
    "color": "#FF0000",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": false,
      "opacity": 1.0,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 4.0
    },
    "outer": {
      "show": true,
      "opacity": 1.0,
      "length": 2.0,
      "thickness": 4.0,
      "offset": 1.0
    }
  },
  {
    "id": "pro-41-marved",
    "name": "MARVED",
    "region": "global",
    "color": "#FF0000",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": false,
      "opacity": 1.0,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 4.0
    },
    "outer": {
      "show": true,
      "opacity": 1.0,
      "length": 2.0,
      "thickness": 4.0,
      "offset": 1.0
    }
  },
  {
    "id": "pro-42-nitro",
    "name": "NITRO",
    "region": "global",
    "color": "#00FFFF",
    "outline": true,
    "outlineOpacity": 1.0,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 0.5,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-43-patitek",
    "name": "PATITEK",
    "region": "global",
    "color": "#FFFFFF",
    "outline": true,
    "outlineOpacity": 1.0,
    "outlineThickness": 1.83,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 3.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-44-rhyme",
    "name": "RHYME",
    "region": "global",
    "color": "#DFFF00",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 5.0,
      "thickness": 2.0,
      "offset": 2.0
    },
    "outer": {
      "show": true,
      "opacity": 0.5,
      "length": 2.0,
      "thickness": 4.0,
      "offset": 3.0
    }
  },
  {
    "id": "pro-45-shroud",
    "name": "SHROUD",
    "region": "global",
    "color": "#00FFFF",
    "outline": true,
    "outlineOpacity": 1.0,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 7.0,
      "thickness": 3.0,
      "offset": 4.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-46-soulcas",
    "name": "SOULCAS",
    "region": "global",
    "color": "#FFFFFF",
    "outline": true,
    "outlineOpacity": 1.0,
    "outlineThickness": 1.0,
    "centerDot": true,
    "centerDotOpacity": 0.5,
    "centerDotThickness": 2.67,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 3.0,
      "thickness": 3.0,
      "offset": 1.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-47-patcutez",
    "name": "PATCUTEZ",
    "region": "global",
    "color": "#FFFFFF",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 0.8,
      "length": 6.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-48-root",
    "name": "ROOT",
    "region": "tr",
    "color": "#00FFFF",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": false,
      "opacity": 0.8,
      "length": 6.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": true,
      "opacity": 0.94,
      "length": 4.0,
      "thickness": 2.0,
      "offset": 0.0
    }
  },
  {
    "id": "pro-49-g4ndhi",
    "name": "G4NDHI",
    "region": "global",
    "color": "#FFFFFF",
    "outline": false,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 4.0,
      "thickness": 2.0,
      "offset": 2.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-50-scream",
    "name": "SCREAM",
    "region": "global",
    "color": "#00FFFF",
    "outline": true,
    "outlineOpacity": 1.0,
    "outlineThickness": 1.0,
    "centerDot": true,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 3.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 1.0,
      "thickness": 1.0,
      "offset": 1.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-51-shahzam",
    "name": "SHAHZAM",
    "region": "global",
    "color": "#00FF00",
    "outline": true,
    "outlineOpacity": 0.5,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 0.75,
      "length": 5.0,
      "thickness": 2.0,
      "offset": 3.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  },
  {
    "id": "pro-52-nukkye",
    "name": "NUKKYE",
    "region": "global",
    "color": "#FFFFFF",
    "outline": true,
    "outlineOpacity": 1.0,
    "outlineThickness": 1.0,
    "centerDot": false,
    "centerDotOpacity": 1.0,
    "centerDotThickness": 2.0,
    "inner": {
      "show": true,
      "opacity": 1.0,
      "length": 3.0,
      "thickness": 2.0,
      "offset": 2.0
    },
    "outer": {
      "show": false,
      "opacity": 0.35,
      "length": 2.0,
      "thickness": 2.0,
      "offset": 10.0
    }
  }
];
