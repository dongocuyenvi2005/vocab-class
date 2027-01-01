const ICONS={"Menu":"<path d=\"M4 5h16\"/><path d=\"M4 12h16\"/><path d=\"M4 19h16\"/>","X":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","Volume2":"<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/><path d=\"M16 9a5 5 0 0 1 0 6\"/><path d=\"M19.364 18.364a9 9 0 0 0 0-12.728\"/>","BookOpenText":"<path d=\"M12 7v14\"/><path d=\"M16 12h2\"/><path d=\"M16 8h2\"/><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"/><path d=\"M6 12h2\"/><path d=\"M6 8h2\"/>","ChevronLeft":"<path d=\"m15 18-6-6 6-6\"/>","ChevronRight":"<path d=\"m9 18 6-6-6-6\"/>","ChevronDown":"<path d=\"m6 9 6 6 6-6\"/>","RotateCcw":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/>","VolumeX":"<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/><line x1=\"22\" x2=\"16\" y1=\"9\" y2=\"15\"/><line x1=\"16\" x2=\"22\" y1=\"9\" y2=\"15\"/>","Check":"<path d=\"M20 6 9 17l-5-5\"/>","CircleCheck":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>","CheckCheck":"<path d=\"M18 6 7 17l-5-5\"/><path d=\"m22 10-7.5 7.5L13 16\"/>","Circle":"<circle cx=\"12\" cy=\"12\" r=\"10\"/>","Play":"<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\"/>","Pause":"<rect x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/><rect x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\"/>","List":"<path d=\"M3 5h.01\"/><path d=\"M3 12h.01\"/><path d=\"M3 19h.01\"/><path d=\"M8 5h13\"/><path d=\"M8 12h13\"/><path d=\"M8 19h13\"/>","ListChecks":"<path d=\"M13 5h8\"/><path d=\"M13 12h8\"/><path d=\"M13 19h8\"/><path d=\"m3 17 2 2 4-4\"/><path d=\"m3 7 2 2 4-4\"/>","Film":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M7 3v18\"/><path d=\"M3 7.5h4\"/><path d=\"M3 12h18\"/><path d=\"M3 16.5h4\"/><path d=\"M17 3v18\"/><path d=\"M17 7.5h4\"/><path d=\"M17 16.5h4\"/>","GraduationCap":"<path d=\"M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z\"/><path d=\"M22 10v6\"/><path d=\"M6 12.5V16a6 3 0 0 0 12 0v-3.5\"/>","Mic":"<path d=\"M12 19v3\"/><path d=\"M19 10v2a7 7 0 0 1-14 0v-2\"/><rect x=\"9\" y=\"2\" width=\"6\" height=\"13\" rx=\"3\"/>","Square":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/>","Download":"<path d=\"M12 15V3\"/><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5\"/>","RotateCw":"<path d=\"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/>","Clock3":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6h4\"/>","ArrowLeftRight":"<path d=\"M8 3 4 7l4 4\"/><path d=\"M4 7h16\"/><path d=\"m16 21 4-4-4-4\"/><path d=\"M20 17H4\"/>","Layers3":"<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\"/><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\"/><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\"/>","Rotate3D":"<path d=\"M16.466 7.5C15.643 4.237 13.952 2 12 2 9.239 2 7 6.477 7 12s2.239 10 5 10c.342 0 .677-.069 1-.2\"/><path d=\"m15.194 13.707 3.814 1.86-1.86 3.814\"/><path d=\"M19 15.57c-1.804.885-4.274 1.43-7 1.43-5.523 0-10-2.239-10-5s4.477-5 10-5c4.838 0 8.873 1.718 9.8 4\"/>","BookOpen":"<path d=\"M12 7v14\"/><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"/>","Languages":"<path d=\"m5 8 6 6\"/><path d=\"m4 14 6-6 2-3\"/><path d=\"M2 5h12\"/><path d=\"M7 2h1\"/><path d=\"m22 22-5-10-5 10\"/><path d=\"M14 18h6\"/>","LibraryBig":"<rect width=\"8\" height=\"18\" x=\"3\" y=\"3\" rx=\"1\"/><path d=\"M7 3v18\"/><path d=\"M20.4 18.9c.2.5-.1 1.1-.6 1.3l-1.9.7c-.5.2-1.1-.1-1.3-.6L11.1 5.1c-.2-.5.1-1.1.6-1.3l1.9-.7c.5-.2 1.1.1 1.3.6Z\"/>","Landmark":"<path d=\"M10 18v-7\"/><path d=\"M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z\"/><path d=\"M14 18v-7\"/><path d=\"M18 18v-7\"/><path d=\"M3 22h18\"/><path d=\"M6 18v-7\"/>","FileText":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>","Sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>","SquarePen":"<path d=\"M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7\"/><path d=\"M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z\"/>","RefreshCw":"<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>","Bookmark":"<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\"/>","BookmarkCheck":"<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\"/><path d=\"m9 10 2 2 4-4\"/>","AlignLeft":"<path d=\"M21 5H3\"/><path d=\"M15 12H3\"/><path d=\"M17 19H3\"/>","PencilLine":"<path d=\"M13 21h8\"/><path d=\"m15 5 4 4\"/><path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/>","Trophy":"<path d=\"M10 14.66v1.626a2 2 0 0 1-.976 1.696A5 5 0 0 0 7 21.978\"/><path d=\"M14 14.66v1.626a2 2 0 0 0 .976 1.696A5 5 0 0 1 17 21.978\"/><path d=\"M18 9h1.5a1 1 0 0 0 0-5H18\"/><path d=\"M4 22h16\"/><path d=\"M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z\"/><path d=\"M6 9H4.5a1 1 0 0 1 0-5H6\"/>","Settings2":"<path d=\"M14 17H5\"/><path d=\"M19 7h-9\"/><circle cx=\"17\" cy=\"17\" r=\"3\"/><circle cx=\"7\" cy=\"7\" r=\"3\"/>","Info":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 16v-4\"/><path d=\"M12 8h.01\"/>","NotebookText":"<path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\"/><path d=\"M9.5 8h5\"/><path d=\"M9.5 12H16\"/><path d=\"M9.5 16H14\"/>","Lightbulb":"<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\"/><path d=\"M9 18h6\"/><path d=\"M10 22h4\"/>","Repeat2":"<path d=\"m2 9 3-3 3 3\"/><path d=\"M13 18H7a2 2 0 0 1-2-2V6\"/><path d=\"m22 15-3 3-3-3\"/><path d=\"M11 6h6a2 2 0 0 1 2 2v10\"/>","OctagonAlert":"<path d=\"M12 16h.01\"/><path d=\"M12 8v4\"/><path d=\"M15.312 2a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586l-4.688-4.688A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2z\"/>","Eye":"<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>","EyeOff":"<path d=\"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49\"/><path d=\"M14.084 14.158a3 3 0 0 1-4.242-4.242\"/><path d=\"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143\"/><path d=\"m2 2 20 20\"/>","RefreshCcw":"<path d=\"M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/><path d=\"M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16\"/><path d=\"M16 16h5v5\"/>","Monitor":"<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/><line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\"/><line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\"/>","Smartphone":"<rect width=\"14\" height=\"20\" x=\"5\" y=\"2\" rx=\"2\" ry=\"2\"/><path d=\"M12 18h.01\"/>","CloudCheck":"<path d=\"m17 15-5.5 5.5L9 18\"/><path d=\"M5.516 16.07A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 3.501 7.327\"/>","HardDrive":"<path d=\"M10 16h.01\"/><path d=\"M2.212 11.577a2 2 0 0 0-.212.896V18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5.527a2 2 0 0 0-.212-.896L18.55 5.11A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z\"/><path d=\"M21.946 12.013H2.054\"/><path d=\"M6 16h.01\"/>","Save":"<path d=\"M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z\"/><path d=\"M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7\"/><path d=\"M7 3v4a1 1 0 0 0 1 1h7\"/>","FlipHorizontal2":"<path d=\"m3 7 5 5-5 5V7\"/><path d=\"m21 7-5 5 5 5V7\"/><path d=\"M12 20v2\"/><path d=\"M12 14v2\"/><path d=\"M12 8v2\"/><path d=\"M12 2v2\"/>","Headphones":"<path d=\"M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3\"/>","Search":"<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>","Highlighter":"<path d=\"m9 11-6 6v3h9l3-3\"/><path d=\"m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4\"/>","Undo2":"<path d=\"M9 14 4 9l5-5\"/><path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11\"/>","Eraser":"<path d=\"M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21\"/><path d=\"m5.082 11.09 8.828 8.828\"/>","Captions":"<rect width=\"18\" height=\"14\" x=\"3\" y=\"5\" rx=\"2\" ry=\"2\"/><path d=\"M7 15h4M15 15h2M7 11h2M13 11h4\"/>","Columns2":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M12 3v18\"/>","CircleHelp":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>","History":"<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/><path d=\"M12 7v5l4 2\"/>","MapPin":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>","ScrollText":"<path d=\"M15 12h-5\"/><path d=\"M15 8h-5\"/><path d=\"M19 17V5a2 2 0 0 0-2-2H4\"/><path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\"/>","CheckCircle2":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>","Video":"<path d=\"m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5\"/><rect x=\"2\" y=\"6\" width=\"14\" height=\"12\" rx=\"2\"/>","AudioLines":"<path d=\"M2 10v3\"/><path d=\"M6 6v11\"/><path d=\"M10 3v18\"/><path d=\"M14 8v7\"/><path d=\"M18 5v13\"/><path d=\"M22 10v3\"/>","UserRound":"<circle cx=\"12\" cy=\"8\" r=\"5\"/><path d=\"M20 21a8 8 0 0 0-16 0\"/>","Moon":"<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>","Snowflake":"<path d=\"m10 20-1.25-2.5L6 18\"/><path d=\"M10 4 8.75 6.5 6 6\"/><path d=\"m14 20 1.25-2.5L18 18\"/><path d=\"m14 4 1.25 2.5L18 6\"/><path d=\"m17 21-3-6h-4\"/><path d=\"m17 3-3 6 1.5 3\"/><path d=\"M2 12h6.5L10 9\"/><path d=\"m20 10-1.5 2 1.5 2\"/><path d=\"M22 12h-6.5L14 15\"/><path d=\"m4 10 1.5 2L4 14\"/><path d=\"m7 21 3-6-1.5-3\"/><path d=\"m7 3 3 6h4\"/>","Keyboard":"<path d=\"M10 8h.01\"/><path d=\"M12 12h.01\"/><path d=\"M14 8h.01\"/><path d=\"M16 12h.01\"/><path d=\"M18 8h.01\"/><path d=\"M6 8h.01\"/><path d=\"M7 16h10\"/><path d=\"M8 12h.01\"/><rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/>","MoveHorizontal":"<path d=\"m18 8 4 4-4 4\"/><path d=\"M2 12h20\"/><path d=\"m6 8-4 4 4 4\"/>","ArrowRight":"<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>","ClipboardCheck":"<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"m9 14 2 2 4-4\"/>","ClipboardList":"<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\"/><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\"/><path d=\"M12 11h4\"/><path d=\"M12 16h4\"/><path d=\"M8 11h.01\"/><path d=\"M8 16h.01\"/>","Flag":"<path d=\"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528\"/>","PauseCircle":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"10\" x2=\"10\" y1=\"15\" y2=\"9\"/><line x1=\"14\" x2=\"14\" y1=\"15\" y2=\"9\"/>","PlayCircle":"<path d=\"M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z\"/><circle cx=\"12\" cy=\"12\" r=\"10\"/>","FileCheck2":"<path d=\"M10.5 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v6\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"m14 20 2 2 4-4\"/>","CalendarDays":"<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/><path d=\"M8 14h.01\"/><path d=\"M12 14h.01\"/><path d=\"M16 14h.01\"/><path d=\"M8 18h.01\"/><path d=\"M12 18h.01\"/><path d=\"M16 18h.01\"/>","PenLine":"<path d=\"M13 21h8\"/><path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/>","MousePointerClick":"<path d=\"M14 4.1 12 6\"/><path d=\"m5.1 8-2.9-.8\"/><path d=\"m6 12-1.9 2\"/><path d=\"M7.2 2.2 8 5.1\"/><path d=\"M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z\"/>","PanelLeft":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/>","ListFilter":"<path d=\"M2 5h20\"/><path d=\"M6 12h12\"/><path d=\"M9 19h6\"/>","SlidersHorizontal":"<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>","Maximize2":"<path d=\"M15 3h6v6\"/><path d=\"m21 3-7 7\"/><path d=\"m3 21 7-7\"/><path d=\"M9 21H3v-6\"/>","XCircle":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m15 9-6 6\"/><path d=\"m9 9 6 6\"/>","BookMarked":"<path d=\"M10 2v8l3-3 3 3V2\"/><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/>","CircleX":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m15 9-6 6\"/><path d=\"m9 9 6 6\"/>","MoveLeft":"<path d=\"M6 8L2 12L6 16\"/><path d=\"M2 12H22\"/>","PanelRight":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M15 3v18\"/>","Quote":"<path d=\"M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z\"/><path d=\"M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z\"/>","FileQuestion":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M12 17h.01\"/><path d=\"M9.1 9a3 3 0 0 1 5.82 1c0 2-3 3-3 3\"/>","ChevronUp":"<path d=\"m18 15-6-6-6 6\"/>","Timer":"<line x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\"/><line x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\"/><circle cx=\"12\" cy=\"14\" r=\"8\"/>","Sparkle":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/>","Medal":"<path d=\"M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15\"/><path d=\"M11 12 5.12 2.2\"/><path d=\"m13 12 5.88-9.8\"/><path d=\"M8 7h8\"/><circle cx=\"12\" cy=\"17\" r=\"5\"/><path d=\"M12 18v-2h-.5\"/>","Feather":"<path d=\"M12.67 19a2 2 0 0 0 1.416-.588l6.154-6.172a6 6 0 0 0-8.49-8.49L5.586 9.914A2 2 0 0 0 5 11.328V18a1 1 0 0 0 1 1z\"/><path d=\"M16 8 2 22\"/><path d=\"M17.5 15H9\"/>","LockKeyhole":"<circle cx=\"12\" cy=\"16\" r=\"1\"/><rect x=\"3\" y=\"10\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M7 10V7a5 5 0 0 1 10 0v3\"/>","Ellipsis":"<circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"19\" cy=\"12\" r=\"1\"/><circle cx=\"5\" cy=\"12\" r=\"1\"/>","TextSearch":"<path d=\"M21 5H3\"/><path d=\"M10 12H3\"/><path d=\"M10 19H3\"/><circle cx=\"17\" cy=\"15\" r=\"3\"/><path d=\"m21 19-1.9-1.9\"/>","BookA":"<path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/><path d=\"m8 13 4-7 4 7\"/><path d=\"M9.1 11h5.7\"/>","Library":"<path d=\"m16 6 4 14\"/><path d=\"M12 6v14\"/><path d=\"M8 8v12\"/><path d=\"M4 4v16\"/>","School":"<path d=\"M14 21v-3a2 2 0 0 0-4 0v3\"/><path d=\"M18 4.933V21\"/><path d=\"m4 6 7.106-3.79a2 2 0 0 1 1.788 0L20 6\"/><path d=\"m6 11-3.52 2.147a1 1 0 0 0-.48.854V19a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a1 1 0 0 0-.48-.853L18 11\"/><path d=\"M6 4.933V21\"/><circle cx=\"12\" cy=\"9\" r=\"2\"/>","Clapperboard":"<path d=\"m12.296 3.464 3.02 3.956\"/><path d=\"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z\"/><path d=\"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/><path d=\"m6.18 5.276 3.1 3.899\"/>","Presentation":"<path d=\"M2 3h20\"/><path d=\"M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3\"/><path d=\"m7 21 5-5 5 5\"/>","BookType":"<path d=\"M10 13h4\"/><path d=\"M12 6v7\"/><path d=\"M16 8V6H8v2\"/><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/>","Split":"<path d=\"M16 3h5v5\"/><path d=\"M8 3H3v5\"/><path d=\"M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3\"/><path d=\"m15 9 6-6\"/>","Scissors":"<circle cx=\"6\" cy=\"6\" r=\"3\"/><path d=\"M8.12 8.12 12 12\"/><path d=\"M20 4 8.12 15.88\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><path d=\"M14.8 14.8 20 20\"/>","NotebookPen":"<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\"/><path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/>","Maximize":"<path d=\"M8 3H5a2 2 0 0 0-2 2v3\"/><path d=\"M21 8V5a2 2 0 0 0-2-2h-3\"/><path d=\"M3 16v3a2 2 0 0 0 2 2h3\"/><path d=\"M16 21h3a2 2 0 0 0 2-2v-3\"/>","Minimize":"<path d=\"M8 3v3a2 2 0 0 1-2 2H3\"/><path d=\"M21 8h-3a2 2 0 0 1-2-2V3\"/><path d=\"M3 16h3a2 2 0 0 1 2 2v3\"/><path d=\"M16 21v-3a2 2 0 0 1 2-2h3\"/>","FileSearch":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><circle cx=\"11.5\" cy=\"14.5\" r=\"2.5\"/><path d=\"M13.3 16.3 15 18\"/>","Volume":"<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/>","MonitorPlay":"<path d=\"M15.033 9.44a.647.647 0 0 1 0 1.12l-4.065 2.352a.645.645 0 0 1-.968-.56V7.648a.645.645 0 0 1 .967-.56z\"/><path d=\"M12 17v4\"/><path d=\"M8 21h8\"/><rect x=\"2\" y=\"3\" width=\"20\" height=\"14\" rx=\"2\"/>","Palette":"<path d=\"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z\"/><circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>","Type":"<path d=\"M12 4v16\"/><path d=\"M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2\"/><path d=\"M9 20h6\"/>","TextCursor":"<path d=\"M17 22h-1a4 4 0 0 1-4-4V6a4 4 0 0 1 4-4h1\"/><path d=\"M7 22h1a4 4 0 0 0 4-4v-1\"/><path d=\"M7 2h1a4 4 0 0 1 4 4v1\"/>","FlagTriangleRight":"<path d=\"M6 22V2.8a.8.8 0 0 1 1.17-.71l11.38 5.69a.8.8 0 0 1 0 1.44L6 15.5\"/>","ListOrdered":"<path d=\"M11 5h10\"/><path d=\"M11 12h10\"/><path d=\"M11 19h10\"/><path d=\"M4 4h1v5\"/><path d=\"M4 9h2\"/><path d=\"M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02\"/>","Expand":"<path d=\"m15 15 6 6\"/><path d=\"m15 9 6-6\"/><path d=\"M21 16v5h-5\"/><path d=\"M21 8V3h-5\"/><path d=\"M3 16v5h5\"/><path d=\"m3 21 6-6\"/><path d=\"M3 8V3h5\"/><path d=\"M9 9 3 3\"/>","PanelTop":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 9h18\"/>","Book":"<path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20\"/>","EllipsisVertical":"<circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"12\" cy=\"5\" r=\"1\"/><circle cx=\"12\" cy=\"19\" r=\"1\"/>","ArrowLeft":"<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>","Clock":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>","Home":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>","ShieldCheck":"<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/><path d=\"m9 12 2 2 4-4\"/>","Backpack":"<path d=\"M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z\"/><path d=\"M8 10h8\"/><path d=\"M8 18h8\"/><path d=\"M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6\"/><path d=\"M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2\"/>","BookOpenCheck":"<path d=\"M12 21V7\"/><path d=\"m16 12 2 2 4-4\"/><path d=\"M22 6V4a1 1 0 0 0-1-1h-5a4 4 0 0 0-4 4 4 4 0 0 0-4-4H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6a1 1 0 0 0 1-1v-1.3\"/>","Scroll":"<path d=\"M19 17V5a2 2 0 0 0-2-2H4\"/><path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\"/>","Calendar":"<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/>","FileClock":"<path d=\"M16 22h2a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v2.85\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M8 14v2.2l1.6 1\"/><circle cx=\"8\" cy=\"16\" r=\"6\"/>"};
(()=>{
// The homepage plane as a small vector cursor. Its nose stays at (1, 2).
// Share one cursor across the page and its controls. Leave editing, zoom,
// drag and unavailable states to their own rules.
function installPaperPlane(){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="22" viewBox="0 0 32 22">
  <defs>
   <linearGradient id="foil" x2=".3" y2="1">
    <stop stop-color="#fff3a9"/><stop offset=".56" stop-color="#ffcd51"/><stop offset="1" stop-color="#ee9414"/>
   </linearGradient>
  </defs>
  <g stroke-linejoin="round">
   <path fill="#ad5209" stroke="#0b1d35" stroke-width="1.8" d="M1.5 2.5 30.6 6.7 24.2 10.6 24 17.8 18.8 14.8 15.7 17.5Z"/>
   <path fill="#ffae29" stroke="#ffcf58" stroke-width=".7" d="m18.6 14.3 2.7-1.9 2.6 5.2Z"/>
   <path fill="#713207" d="m21.2 12.3 3-1.8-.3 7Z"/>
   <path fill="url(#foil)" stroke="#ffe18b" stroke-width=".8" d="M1.7 2.6 30.1 6.8 24 10.5ZM1.7 2.6 21.2 12.4 15.7 17.1Z"/>
   <path fill="none" stroke="#fff4b6" stroke-width=".75" d="M3 3 24 10.4 29.9 6.9M4 4.2 21 12.5 15.8 17"/>
  </g>
 </svg>`;
 const style=document.createElement('style');
 style.textContent=`@media screen and (any-pointer:fine) and (forced-colors:none){
  :root{--bw-plane:url("data:image/svg+xml,${encodeURIComponent(svg)}") 1 2,auto}
  html,body{cursor:var(--bw-plane)}
  :where(a,button,summary,select,label,[role=button],[role=link],[role=tab],[role=menuitem],
   input:is([type=button],[type=submit],[type=reset],[type=image],[type=checkbox],[type=radio],[type=range],[type=file]),
   [data-side],[data-ve-token],.bw-over-mascot,.w-link,.w-image-paste,.wb-choice,
   .lis-review-chip:is(.wrong,.blank),.vv-focus,.vc-video-item
  ):not(:disabled,[aria-disabled=true],[aria-busy=true],.w-zoomable,.w-zoom-stage),
  input[type=file]:enabled::file-selector-button{cursor:var(--bw-plane)!important}
  :where([contenteditable]:not([contenteditable=false]),[role=textbox]){cursor:text}
 }`;
 document.head.append(style);
}
installPaperPlane();

// A lamp-coloured halo under the native mouse cursor. One composited layer,
// no trail, no running animation when the mouse is still.
function installCursorLight(){
 const light=document.createElement('div');
 light.id='bw-cursor-light';
 light.setAttribute('aria-hidden','true');
 light.style.cssText=`
  position:fixed;inset:-30px auto auto -30px;width:60px;height:60px;
  margin:0;padding:0;border:0;pointer-events:none;user-select:none;
  z-index:2147483647;will-change:transform;
  background:radial-gradient(circle closest-side,
   #ffe6a4bc 0%,#ffd26888 20%,#ffb63552 42%,#ff9f191b 68%,#ffac2500 100%)`;
 let frame=0,x,y,layer;
 function hide(){
  if(frame)cancelAnimationFrame(frame);
  frame=0;layer=null;
  light.remove();
 }
 function draw(){
  frame=0;
  light.style.transform=`translate3d(${x}px,${y}px,0)`;
  // Keep the light above native modal backdrops, even during dialog transitions.
  if(light.parentNode!==layer){
   light.remove();
   const top=layer!==document.body && 'showPopover' in light;
   if(top)light.popover='manual';
   else light.removeAttribute('popover');
   layer.append(light);
   if(top && light.isConnected)light.showPopover();
  }
 }
 function move(event){
  const target=event.target;
  if(event.pointerType!=='mouse'||!(target instanceof Element)||target.localName==='iframe')return hide();
  if(event.type==='pointerover'||!light.isConnected){
   layer=target.closest('dialog[open]')||document.body;
   const editing=target.closest('input,textarea,select,[contenteditable]:not([contenteditable=false])');
   // Offset the glow towards the wing, without shifting the click point.
   // Check only when entering an element, never on every mouse movement.
   const plane=getComputedStyle(target).cursor.startsWith('url(');
   light.style.translate=plane?'11px 6px':'none';
   light.style.opacity=editing&&!plane?'.44':'1';
  }
  x=event.clientX;y=event.clientY;
  if(!frame)frame=requestAnimationFrame(draw);
 }
 const passive={capture:true,passive:true};
 document.addEventListener('pointerover',move,passive);
 document.addEventListener('pointermove',move,passive);
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide()},passive);
 document.addEventListener('pointercancel',hide,passive);
 document.addEventListener('visibilitychange',hide);
 window.addEventListener('pagehide',hide);
 window.addEventListener('beforeprint',hide);
 window.addEventListener('blur',hide);
}
installCursorLight();


})();

export function start(lessonNo,lesson,account,videoBytes){
const {P,Q,cues,images,SGK,meta}=lesson;
document.title='Bài '+lessonNo+' · History | Bandwing IELTS';
let vidExit;
function leaveClips() { if (vidExit) vidExit(); vidExit=null; }

function renderClips() {
  leaveClips();
  const d=s.video||(s.video={});
  const quiz=lesson.quiz;
  const total=cues[cues.length-1].end;
  const fresh=()=>({time:0,frontier:0,passed:0,first:[],score:0,done:false,popup:false,at:null,choice:null});
  for (const [k,v] of Object.entries(fresh())) if(d[k]===undefined)d[k]=v;
  d.attempts ||= [];
  d.speed ||= 1;
  d.sub ||= 'both';
  d.frontier=Math.max(d.time,d.frontier);
  const stamps=[...quiz,{label:'Câu hỏi tổng kết',from:quiz[2].to,img:cues[11].pic??4}];
  stage.innerHTML=`<div class="vid-layout">
    <div class="vid-player">
      <div class="vid-main">
        <div class="vid-screen">
          <video playsinline preload="metadata" disablepictureinpicture disableremoteplayback controlslist="nofullscreen noremoteplayback" aria-label="${meta.heading}"></video>
          <button type="button" class="vid-big" aria-label="Phát video">${ic('Play')}</button>
        </div>
        <div class="vid-captions" lang="en"><b></b><span lang="vi"></span></div>
        <div class="vid-bar">
          <input class="vid-range" type="range" min="0" max="${total}" step=".1" value="${d.time}" aria-label="Vị trí video">
          <div class="vid-controls">
            <button type="button" class="vid-toggle" aria-label="Phát video">${ic('Play')}</button>
            <button type="button" class="vid-rewind" title="Nghe lại câu" aria-label="Nghe lại câu">${ic('RotateCcw')}</button>
            <span class="vid-time"></span>
            <button type="button" class="vid-sound" aria-label="Tắt tiếng">${ic('Volume2')}</button>
            <select class="vid-speed" aria-label="Tốc độ">${[0.75,1,1.25,1.5].map(n=>`<option value="${n}">${n}×</option>`).join('')}</select>
            <select class="vid-langs" aria-label="Phụ đề"><option value="both">Anh – Việt</option><option value="en">Tiếng Anh</option><option value="none">Tắt phụ đề</option></select>
          </div>
        </div>
        <div class="vid-error" role="alert" hidden>Chưa phát được video. <button type="button" class="btn flat">Tải lại</button></div>
      </div>
      <div class="vid-cover" hidden><section class="vid-dialog" role="dialog" aria-label="Kiểm tra sau khi nghe"></section></div>
      <button type="button" class="vid-full" aria-label="Phóng to">${ic('Maximize')}</button>
    </div>
    <aside class="vid-aside">
      <div class="row between"><h3>${lessonNo===11?'Ba nền văn minh':'Nội dung video'}</h3><b class="vid-count"></b></div>
      <p class="muted">Video sẽ dừng sau mỗi phần. Trả lời đúng để xem tiếp.</p>
      <div class="vid-steps">${stamps.map((ch,i)=>`<button type="button" data-jump="${i}"><img alt="" src="${esc(images[ch.img])}"><span>${ch.label}<small>${clock(ch.from)} · <span></span></small></span></button>`).join('')}</div>
      <p class="vid-result"></p><button type="button" class="btn flat vid-speech">${ic('Mic')} Nói tóm tắt</button>
    </aside>
  </div>`;
  const root=stage.querySelector('.vid-layout'), el=name=>root.querySelector('.vid-'+name);
  const player=el('player'), v=root.querySelector('video'), dialog=el('dialog'), cover=el('cover'), seek=el('range');
  el('speech').onclick=()=>{v.pause();openSpeech()};
  const steps=Array.from(el('steps').querySelectorAll('button'));
  let savedAt=0, cue=-1, mark=-1, alive=true, frame=0, storedOverflow=null, nativeActive=false;
  const limit=()=>quiz[d.at===null?d.passed:d.at]?.to??total;
  const persist=(force=false)=>{
    if (!alive||s.video!==d) return;
    const now=Date.now();
    if(force||now-savedAt>750){save();savedAt=now;}
  };
  function status(){
    el('count').textContent=d.passed+' / 3';
    el('result').textContent='Đúng ngay lần đầu  '+d.score+'/3';
    steps.forEach((b,i)=>{
      const passed=i===3?d.done:d.passed>i;
      b.disabled=d.popup||d.done||d.frontier+.01<stamps[i].from;
      b.classList.toggle('vid-current',!d.done&&(d.at??d.passed)===i);
      b.querySelector('small span').textContent=passed?'Đã xong':d.popup&&i===d.at?'Đang trả lời':b.disabled?'Chưa mở':'Xem lại';
    });
  }
  function position(){
    seek.value=d.time;
    el('time').textContent=clock(d.time)+' / '+clock(total);
    const index=cues.findIndex(c=>c.end>d.time+.0001), i=index<0?cues.length-1:index;
    if(cue!==i){
      cue=i;
      el('captions').querySelector('b').textContent=cues[i].en;
      el('captions').querySelector('span').textContent=cues[i].vi;
    }
    const n=stamps.filter(ch=>d.frontier+.01>=ch.from).length;
    if(n!==mark){mark=n;status();}
  }
  function refreshPlay(){
    el('big').hidden=!v.paused||!!v.error;
    el('toggle').innerHTML=ic(v.paused?'Play':'Pause');
    el('toggle').setAttribute('aria-label',v.paused?'Phát video':'Tạm dừng');
  }
  function setPosition(t) {
    d.time=Math.max(0,Math.min(t,d.frontier,limit()));
    if(v.readyState && Math.abs(v.currentTime-d.time)>.012) v.currentTime=d.time;
    position(); persist(true);
  }
  function present(){
    const visible=d.popup||d.done;
    cover.hidden=!visible;
    el('main').inert=visible;
    status();
    if(!visible) {dialog.innerHTML='';return;}
    if(d.done) {
      dialog.innerHTML=`<div class="vid-kicker">Hoàn thành video</div>
        <h3>Đã trả lời đúng cả 3 câu</h3>
        <p>Đúng ngay lần đầu <b>${d.score}/3</b> · Lượt học ${d.attempts.length}</p>
        <p lang="en">${esc(cues[cues.length-1].en)}</p>
        <p class="muted">${esc(cues[cues.length-1].vi)}</p>
        <div class="row"><button type="button" class="btn primary" data-video-action="speak">${ic('Mic')} Nói tóm tắt</button><button type="button" class="btn flat" data-video-action="read">Reading</button>
        <button type="button" class="btn flat" data-video-action="reset">${ic('RotateCcw')} Xem lại từ đầu</button></div>`;
    } else {
      const i=d.at,q=quiz[i], answered=d.choice!==null, yes=d.choice===q.key, hint=!!dialog.querySelector('details[open]');
      dialog.innerHTML=`<div class="vid-kicker">Câu ${i+1}/3 · ${q.label}</div>
        <h3 lang="en">${esc(q.q)}</h3>
        <details ${hint?'open':''}><summary>Dịch câu hỏi</summary>${esc(q.vi)}</details>
        <div class="vid-options">${q.options.map((o,k)=>`<button type="button" data-answer="${k}" lang="en" ${answered?'disabled':''} class="${d.choice===k?(yes?'vid-yes':'vid-no'):''}"><b>${'ABCD'[k]}</b>${esc(o)}</button>`).join('')}</div>
        ${answered?`<p class="vid-why" role="status"><b>${yes?'Chính xác!':'Chưa đúng.'}</b> ${esc(q.why)}</p>`:''}
        <div class="row">${answered?`<button type="button" class="btn primary" data-video-action="${yes?'next':'retry'}">${yes?(i===2?'Xem câu kết':'Xem tiếp'):'Trả lời lại'}</button>`:''}
          <button class="btn flat" type="button" data-video-action="again">${ic('RotateCcw')} Nghe lại đoạn</button></div>`;
    }
    cover.scrollTop=0;
    dialog.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
  }
  function atGate(){
    if(d.popup||d.done||!alive) return;
    const i=d.at??d.passed;
    if(i>=quiz.length) return;
    d.at=i;d.popup=true;
    d.frontier=Math.max(d.frontier,quiz[i].to);
    v.pause();setPosition(quiz[i].to);present();
  }
  function ended(){
    if(!alive||d.popup||d.done)return;
    if(d.passed<3||d.at!==null){atGate();return;}
    d.done=true; d.time=d.frontier=total;
    d.attempts.push({score:d.score,first:[...d.first]});
    position();present();persist(true);
  }
  function tick(){
    if(!alive||v.seeking||!v.readyState||d.popup||d.done)return;
    const now=v.currentTime;
    if(now>=limit()-.012&&limit()<total){atGate();return;}
    d.time=Math.max(0,Math.min(total,now));d.frontier=Math.max(d.frontier,d.time);
    position();persist();
  }
  function watch(){
    if(!alive||v.paused)return;
    if(limit()<total&&v.currentTime>=limit()-.012) tick();
    if(!v.paused)frame=requestAnimationFrame(watch);
  }
  function play(){
    if(!clipUrl){queued=true;return}
    if(!alive||d.popup||d.done)return;
    if(d.time>=limit()-.012&&limit()<total){atGate();return;}
    if(d.time>=total-.015){ended();return;}
    v.play().catch(err=>{if(alive&&err.name!=='AbortError'){refreshPlay();toast('Bấm phát để tiếp tục xem.');}});
  }
  const pauseOrPlay=()=>{if(v.paused)play();else v.pause();};
  function rewind(t){
    if(d.popup||d.done)return;
    if(t>d.frontier+.08){position();toast('Em chỉ có thể tua trong phần đã xem.');return;}
    setPosition(t);
  }
  dialog.onclick=e=>{
    e.stopPropagation();
    const button=e.target.closest('button');
    if(!button||button.disabled)return;
    if(button.dataset.answer!==undefined&&d.popup&&d.choice===null){
      const k=Number(button.dataset.answer),i=d.at;
      d.choice=k;
      if(d.first[i]==null){d.first[i]=k;if(k===quiz[i].key)d.score++;}
      if(k===quiz[i].key)d.passed=Math.max(d.passed,i+1);
      persist(true);present();return;
    }
    switch(button.dataset.videoAction) {
      case 'reset':
        Object.assign(d,fresh());
        setPosition(0);present();play();break;
      case 'speak': if(document.fullscreenElement===player)document.exitFullscreen().catch(()=>{});expand(false);openSpeech();break;
      case 'read': go('reading');break;
      case 'retry': d.choice=null;present();persist(true);break;
      case 'again':
        if(d.choice!==quiz[d.at].key)d.choice=null;
        d.popup=false;setPosition(quiz[d.at].from);present();play();break;
      case 'next':
        if(d.choice!==quiz[d.at].key)return;
        d.choice=null;d.popup=false;d.at=null;present();persist(true);play();break;
    }
  };
  steps.forEach((b,i)=>b.onclick=()=>{if(!b.disabled){rewind(stamps[i].from);play();}});
  el('screen').onclick=pauseOrPlay;el('toggle').onclick=pauseOrPlay;
  el('rewind').onclick=()=>{rewind(cues[Math.max(0,cue)].start);play();};
  seek.oninput=()=>rewind(Number(seek.value));
  el('sound').onclick=()=>{
    v.muted=!v.muted;el('sound').innerHTML=ic(v.muted?'VolumeX':'Volume2');
    el('sound').setAttribute('aria-label',v.muted?'Bật tiếng':'Tắt tiếng');
  };
  el('speed').value=d.speed;
  el('speed').onchange=()=>{v.playbackRate=d.speed=Number(el('speed').value);persist(true);};
  el('langs').value=d.sub;
  el('langs').onchange=()=>{
    d.sub=el('langs').value;
    el('captions').hidden=d.sub==='none';el('captions').querySelector('span').hidden=d.sub!=='both';persist(true);
  };
  el('langs').onchange();
  v.onloadedmetadata=()=>{if(alive){v.playbackRate=d.speed;setPosition(d.time);}};
  v.ontimeupdate=tick; v.onended=ended;
  v.onplay=()=>{
    if(d.popup||d.done||!alive){v.pause();return;}
    refreshPlay();cancelAnimationFrame(frame);frame=requestAnimationFrame(watch);
  };
  v.onpause=()=>{cancelAnimationFrame(frame);refreshPlay();tick();persist(true);};
  v.onseeking=()=>{
    if(!alive)return;
    if(d.popup||d.done||v.currentTime>d.frontier+.12) {
      if(Math.abs(v.currentTime-d.time)>.035) v.currentTime=d.time;
    }
  };
  v.onerror=()=>{if(alive){el('error').hidden=false;refreshPlay();}};
  const full=()=>{
    const on=document.fullscreenElement===player||player.classList.contains('vid-expanded');
    el('full').innerHTML=ic(on?'Minimize':'Maximize');
    el('full').setAttribute('aria-label',on?'Thu nhỏ':'Phóng to');
  };
  function expand(enable){
    if(enable&&storedOverflow===null){storedOverflow=document.body.style.overflow;document.body.style.overflow='hidden';}
    else if(!enable&&storedOverflow!==null){document.body.style.overflow=storedOverflow;storedOverflow=null;}
    player.classList.toggle('vid-expanded',enable);full();
  }
  el('full').onclick=async()=>{
    if(document.fullscreenElement===player){await document.exitFullscreen().catch(()=>{});return;}
    if(player.classList.contains('vid-expanded')){expand(false);return;}
    try{if(!player.requestFullscreen)throw new Error();await player.requestFullscreen();}
    catch{if(alive)expand(true);}
  };
  function keys(e){
    if(e.key==='Escape'&&player.classList.contains('vid-expanded'))expand(false);
    if(!modal.open&&e.code==='Space'&&!e.repeat&&!d.popup&&!d.done&&!e.target.closest('button,input,summary,select,textarea,a,[contenteditable]')){
      e.preventDefault();pauseOrPlay();
    }
  }
  const onHide=()=>{if(document.hidden){v.pause();persist(true);}};
  document.addEventListener('visibilitychange',onHide);
  document.addEventListener('keydown',keys);
  document.addEventListener('fullscreenchange',full);
  vidExit=()=>{
    persist(true);alive=false;controller.abort();
    if(clipUrl)URL.revokeObjectURL(clipUrl);cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange',onHide);
    document.removeEventListener('keydown',keys);document.removeEventListener('fullscreenchange',full);
    if(document.fullscreenElement===player)document.exitFullscreen().catch(()=>{});
    expand(false);
    v.onpause=v.onended=v.ontimeupdate=v.onloadedmetadata=v.onseeking=v.onerror=v.onplay=null;
    v.pause();v.removeAttribute('src');v.load();
  };
  let clipUrl, queued=false;
  const controller=new AbortController();
  async function loadClip(){
    el('error').hidden=true;
    el('big').hidden=true;
    el('time').textContent='Đang tải video…';
    try{
      const buffer=await videoBytes(controller.signal);
      if(!alive)return;
      clipUrl=URL.createObjectURL(new Blob([buffer],{type:'video/mp4'}));
      v.src=clipUrl;
      position();refreshPlay();
      if(queued){queued=false;play()}
    }catch{
      if(alive){queued=false;position();el('error').hidden=false}
    }
  }
  el('error').querySelector('button').onclick=()=>{
    if(clipUrl)URL.revokeObjectURL(clipUrl);
    clipUrl=null;queued=true;loadClip();
  };
  position();present();v.poster=images[cues[0].pic??1];loadClip();

}

'use strict';
function openWords(){
  const cards=lesson.cards;
  const n=cards.length, valid=i=>Number.isInteger(i)&&i>=0&&i<n;
  const prev=s.words||{};
  const w=s.words={i:valid(prev.i)?prev.i:0,seen:Array.isArray(prev.seen)?[...new Set(prev.seen.filter(valid))]:[],auto:prev.auto!==false};
  if(page==='video')stage.querySelector('video')?.pause();
  popup('Từ vựng',`<section id="wdDeck" aria-label="Thẻ từ Bài ${lessonNo}">
    <div class="wdTop"><b id="wdIndex"></b><span id="wdCount"></span></div>
    <div id="wdSteps" aria-label="Chọn thẻ">${cards.map((_,i)=>`<button type="button" data-wd="${i}" aria-label="Thẻ ${i+1}"><i></i></button>`).join('')}</div>
    <button type="button" id="wdCard" aria-live="polite"></button>
    <div class="wdNav">
      <button type="button" class="btn flat" id="wdBack" aria-label="Thẻ trước">${ic('ChevronLeft')}</button>
      <button type="button" class="btn flat" id="wdPlay">${ic('Volume2')} Nghe</button>
      <button type="button" class="btn primary" id="wdNext"></button>
    </div>
    <div class="wdBottom"><label><input id="wdAuto" type="checkbox">Tự đọc</label><span id="wdHint"></span></div>
    <div id="wdError" role="status" hidden></div>
  </section>`);
  const root=modal.querySelector('#wdDeck'), el=id=>root.querySelector('#wd'+id);
  const card=el('Card'), to=el('Next'), dots=[...el('Steps').children], auto=el('Auto');
  const synth=window.speechSynthesis, available=!!(synth&&window.SpeechSynthesisUtterance);
  let back=false,voice=null,swipe=null,noClick=0;
  const alive=()=>modal.open&&root.isConnected;
  function stop(){
    if(voice){voice=null;synth.cancel()}
  }
  function warn(){
    el('Error').textContent='Máy chưa phát được giọng đọc. Em có thể bật giọng tiếng Anh trong cài đặt thiết bị.';
    el('Error').hidden=false;
  }
  function say(){
    if(!alive()||!available)return;
    stop();el('Error').hidden=true;
    try{
      const u=voice=new SpeechSynthesisUtterance(cards[w.i][0]);
      u.lang='en-GB';u.rate=.88;
      const voices=synth.getVoices(), pick=voices.find(v=>/^en[-_]GB/i.test(v.lang))||voices.find(v=>/^en[-_]/i.test(v.lang));
      if(pick){u.voice=pick;u.lang=pick.lang}
      u.onerror=e=>{if(alive()&&voice===u&&!['interrupted','canceled'].includes(e.error))warn()};
      synth.speak(u);
    }catch{warn()}
  }
  auto.checked=w.auto&&available;
  if(!available){auto.disabled=el('Play').disabled=true;warn()}
  function draw(){
    const [en,pos,ipa,vi,ex,src,syn,ant]=cards[w.i];
    el('Index').textContent='Thẻ '+(w.i+1)+' / '+n;
    el('Count').textContent=w.seen.length===n?'Đã xem đủ 12 thẻ':'Đã lật '+w.seen.length+' / '+n;
    dots.forEach((d,i)=>{d.classList.toggle('seen',w.seen.includes(i));d.setAttribute('aria-current',String(w.i===i))});
    const phrase=ex.replace(new RegExp(en,'i'),'<b>$&</b>');
    card.classList.toggle('wdReverse',back);
    card.innerHTML=`<span class="wdOrigin">${src}</span>
      ${back?`<strong>${vi}</strong><span class="wdEx" lang="en">${phrase}</span>
      ${syn||ant?`<span class="wdPair">${syn?'Gần nghĩa · <b lang="en">'+syn+'</b>':''}${ant?'<br>Trái nghĩa · <b lang="en">'+ant+'</b>':''}</span>`:''}`:
      `<strong lang="en">${en}</strong><span class="wdPos">${pos}</span><span class="wdIpa" lang="en">${ipa}</span>`}
      <span class="wdFlip">${ic('FlipHorizontal2')} ${back?'Xem từ':'Lật thẻ'}</span>`;
    const missing=w.seen.length<n;
    to.innerHTML=w.i<n-1?'Tiếp '+ic('ChevronRight'):missing?'Thẻ chưa lật':'Xong '+ic('Check');
    el('Hint').textContent=w.seen.length===n?'Chọn vạch để ôn lại':'Vuốt hoặc dùng phím ← →';
    save();
  }
  function change(i){
    if(!alive())return;
    stop();w.i=(i+n)%n;back=false;draw();if(auto.checked)say();
  }
  function step(){
    if(w.i===n-1){
      const unseen=cards.findIndex((_,i)=>!w.seen.includes(i));
      if(unseen===-1)return modal.close();
      if(unseen===w.i)return flip();
      return change(unseen);
    }
    change(w.i+1);
  }
  function flip(){
    back=!back;if(back&&!w.seen.includes(w.i))w.seen.push(w.i);
    draw();
  }
  dots.forEach((d,i)=>{d.onclick=()=>change(i)});
  el('Back').onclick=()=>change(w.i-1);to.onclick=step;el('Play').onclick=say;
  auto.onchange=()=>{w.auto=auto.checked;save();if(w.auto)say();else stop()};
  card.onclick=e=>{if(!e.detail||Date.now()>noClick)flip()};
  card.onpointerdown=e=>{
    swipe=null;
    if(!e.isPrimary||e.pointerType==='mouse')return;
    swipe=[e.clientX,e.clientY,e.pointerId];card.setPointerCapture?.(e.pointerId);
  };
  card.onpointercancel=()=>swipe=null;
  card.onpointerup=e=>{
    if(!swipe||swipe[2]!==e.pointerId)return;
    const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];swipe=null;
    if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4){noClick=Date.now()+400;change(w.i+(dx<0?1:-1))}
  };
  function keys(e){
    if(!alive()||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();change(w.i+(e.key==='ArrowRight'?1:-1))}
    if(e.code==='Space')e.stopPropagation();
  }
  modal.addEventListener('keydown',keys);
  modal.addEventListener('close',()=>{stop();modal.removeEventListener('keydown',keys)},{once:true});
  draw();card.focus({preventScroll:true});modal.scrollTop=0;if(auto.checked)say();
}

function openHistoryQuiz(){
  const groups=meta.labels,bank=lesson.bank;
  const total=bank.length, letters='ABCD';
  const fresh=()=>({version:1,answers:Array(total).fill(null),graded:false,runs:[]});
  if(s.hist?.version!==1 || !Array.isArray(s.hist.answers) || s.hist.answers.length!==total || !Array.isArray(s.hist.runs)) s.hist=fresh();
  const h=s.hist;
  const count=()=>h.answers.filter(v=>Number.isInteger(v)&&v>=0&&v<4).length;
  const tally=()=>bank.reduce((sum,q,i)=>sum+Number(h.answers[i]===q.key),0);
  function question(q,i){
    const a=h.answers[i],done=h.graded,ok=a===q.key;
    const choices=q.choices.map((t,k)=>{
      const selected=a===k;
      const status=done?(k===q.key?'hp-good':selected?'hp-bad':''):'';
      return '<label class="hp-option '+status+'">'+
        '<input type="radio" name="hp'+i+'" data-hp-q="'+i+'" value="'+k+'" '+(selected?'checked ':'')+(done?'disabled':'')+'>'+
        '<b>'+letters[k]+'</b><span>'+t+'</span></label>';
    }).join('');
    const review=done?'<div class="hp-reason '+(ok?'hp-correct':'hp-incorrect')+'"><b>'+
      (ok?'Đúng · '+letters[q.key]:'Em chọn '+letters[a]+' · Đáp án đúng '+letters[q.key])+
      '</b><p>'+q.why+'</p><small>'+q.ref+'</small></div>':'';
    return '<fieldset><legend><span>'+ (i+1) +'.</span> '+q.ask+'</legend><div class="hp-options">'+choices+'</div>'+review+'</fieldset>';
  }
  function paint(){
    const completed=h.graded;
    const lead=completed?
      '<div class="hp-summary"><strong>Đúng '+tally()+'/'+total+' câu</strong><span>Lần làm thứ '+h.runs.length+
      (h.runs.length>1?' · Lần đầu '+(Number(h.runs[0]?.score)||0)+'/'+total:'')+'</span></div>':
      '<div class="hp-intro">Chọn một đáp án cho mỗi câu. Điểm Lịch sử được tính riêng với Reading.</div>';
    const body=groups.map((name,i)=>'<section><h3>'+name+'</h3>'+question(bank[2*i],2*i)+question(bank[2*i+1],2*i+1)+'</section>').join('');
    const foot=completed?'<button type="button" class="btn flat" data-act="close">Về Reading</button><button type="button" class="btn primary" data-hp-retry>Làm lại</button>':
      '<span class="hp-meter" role="status"></span><button class="btn primary" type="submit">Nộp bài Sử</button>';
    popup('Kiểm tra Lịch sử','<form class="hp-quiz" autocomplete="off">'+lead+body+'<div class="hp-bottom">'+foot+'</div></form>');
    const form=modal.querySelector('.hp-quiz');
    const meter=form.querySelector('.hp-meter');
    const progress=()=>{meter.textContent='Đã làm '+count()+'/'+total+' câu'};
    modal.scrollTop=0;
    modal.querySelector('.dialoghead button')?.focus({preventScroll:true});
    form.onsubmit=e=>{
      e.preventDefault();
      if(h.graded)return;
      const missing=h.answers.findIndex(a=>!Number.isInteger(a)||a<0||a>3);
      if(missing!==-1){
        meter.textContent='Còn '+(total-count())+' câu chưa làm';
        const first=form.querySelector('[data-hp-q="'+missing+'"]');
        first.closest('fieldset').scrollIntoView({block:'start'});
        first.focus({preventScroll:true});
        return;
      }
      h.graded=true;
      h.runs.push({score:tally(),answers:h.answers.slice()});
      save();
      paint();
    };
    if(completed){
      form.querySelector('[data-hp-retry]').onclick=()=>{
        h.answers=fresh().answers;
        h.graded=false;
        save();
        paint();
      };
    }else{
      progress();
      form.onchange=e=>{
        if(h.graded||!e.target.matches('[data-hp-q]'))return;
        h.answers[+e.target.dataset.hpQ]=+e.target.value;
        progress();
        save();
      };
    }
  }
  paint();
}

'use strict';
// The audio blob never goes into the shared lesson state.
const recapAudio = new Map();
let recapDispose = null;
function recapDB(id, take){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('bandwing-history-10-video-recap-'+(lesson.enhanced?'plus-':'')+account+'-'+lessonNo,1);
    req.onupgradeneeded=()=>req.result.createObjectStore('takes');
    req.onerror=req.onblocked=()=>reject(new Error('Unavailable'));
    req.onsuccess=()=>{
      const db=req.result;
      try{
        const tx=db.transaction('takes',take?'readwrite':'readonly');
        const store=tx.objectStore('takes');
        const op=take?store.put(take,id):store.get(id);
        tx.oncomplete=()=>{db.close();resolve(op.result)};
        tx.onabort=()=>{db.close();reject(tx.error)};
      }catch(err){db.close();reject(err)}
    };
  });
}
function openSpeech(){
  recapDispose?.();
  stage.querySelector('video')?.pause();
  const sp=meta.speak;
  const d=s.speak||(s.speak={});
  const supported=!!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  popup('Tóm tắt bằng tiếng Anh',`<div class="recap-box">
    <h3 lang="en">${sp[0]}</h3>
    <p>Nói khoảng <b>45–60 giây</b>. ${sp[1]}</p>
    <ul class="recap-points">${sp.slice(2,5).map(([name,terms])=>'<li><b>'+name+'</b><span lang="en">'+terms+'</span></li>').join('')}</ul>
    <details><summary>Gợi ý cách nói</summary><p lang="en">${sp[5]}</p></details>
    <div class="recap-studio">
      <div class="row between"><button type="button" class="recap-mic btn primary">${ic('Mic')} Bắt đầu thu</button>
      <span class="recap-clock" aria-label="Thời lượng bản ghi">0:00</span></div>
      <p class="muted recap-state" role="status">Bản ghi chỉ lưu trong trình duyệt này. Thu lại sẽ thay bản ghi trước.</p>
      <div class="recap-player" hidden>
        <audio controls preload="metadata" aria-label="Nghe lại bài nói"></audio>
        <a download>${ic('Download')} Tải bản ghi</a>
      </div>
    </div>
    <label class="recap-label"><b>Ghi chú hoặc nhập bài nói</b>
      <textarea class="recap-draft" rows="3" lang="en" maxlength="4500" placeholder="${sp[5].split("…")[0]}…"></textarea>
    </label>
    <div class="recap-review" hidden>
      <b>Tự kiểm tra</b>
      ${sp[6].map(q=>`<label><input type="checkbox"><span>${q}</span></label>`).join('')}
    </div>
    <div class="row between"><span class="recap-progress muted" aria-live="polite"></span><button class="btn flat recap-close" type="button">Quay lại video</button></div>
  </div>`);
  modal.scrollTop=0;
  const box=modal.querySelector('.recap-box'), el=x=>box.querySelector('.recap-'+x);
  const mic=el('mic'), state=el('state'), draft=el('draft'), audio=box.querySelector('audio'), link=box.querySelector('a');
  const checks=Array.from(box.querySelectorAll('input'));
  let closed=false, stream=null, recorder=null, url='', started=0, timer=null, busy=false, live=false;
  const active=()=>!closed&&modal.open&&box.isConnected;
  const current=()=>s.speak===d;
  const keep=()=>{if(current())save()};
  const usable=()=>!!url||!!draft.value.trim();
  function refresh(){
    el('clock').textContent=clock(live?(performance.now()-started)/1000:url?(d.seconds||0):0);
    mic.disabled=busy||!supported;
    mic.classList.toggle('recap-live',live);
    mic.innerHTML=live?ic('Square')+' Dừng thu':busy?'Đang xử lý…':url?ic('RotateCcw')+' Thu lại':ic('Mic')+' Bắt đầu thu';
    el('player').hidden=!url||live;
    el('review').hidden=!usable()||live||busy;
    el('progress').textContent=usable()&&!live?checks.filter(c=>c.checked).length+'/3 ý đã tự kiểm tra':'';
  }
  function attach(blob){
    if(url)URL.revokeObjectURL(url);
    url=URL.createObjectURL(blob);
    link.href=audio.src=url;
    link.download='Bandwing-Su10-Bai'+lessonNo+'.'+(/mp4|aac/i.test(blob.type)?'m4a':/ogg/i.test(blob.type)?'ogg':'webm');
  }
  function release(){
    stream?.getTracks().forEach(track=>track.stop());
    stream=null;
    clearInterval(timer);
  }
  function stop(){
    if(!live)return;
    live=false;busy=true;
    try {if(recorder.state!=='inactive')recorder.stop()}finally{release()}
    if(active())refresh();
  }
  async function begin(){
    busy=true;audio.pause();refresh();
    state.textContent='Cho phép dùng micro để bắt đầu thu.';
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(!active()||!current()){release();return}
      const mime=['audio/mp4','audio/webm;codecs=opus','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported?.(t)&&audio.canPlayType(t));
      try{recorder=new MediaRecorder(stream,mime?{mimeType:mime}:{})}
      catch{recorder=new MediaRecorder(stream)}
      const parts=[];
      let failed=false;
      recorder.ondataavailable=e=>{if(e.data?.size)parts.push(e.data)};
      recorder.onerror=()=>{failed=true;stop()};
      recorder.onstop=async()=>{
        release(); live=false;busy=false;
        if(!current())return;
        if(failed||!parts.length){
          if(active()){state.textContent='Chưa nhận được âm thanh. Thử thu lại hoặc nhập bài nói.';refresh()}
          return;
        }
        const take=new Blob(parts,{type:recorder.mimeType||parts[0].type||mime||'audio/webm'});
        const id=d.recordId||(window.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2));
        const rev=Date.now()+'-'+Math.random().toString(36).slice(2);
        d.recordId=id;d.revision=rev;d.seconds=Math.max(1,Math.round((performance.now()-started)/1000));
        d.checks=[];d.done=false;d.saved=false;
        recapAudio.set(id,{take,rev});
        keep();
        if(active()){checks.forEach(c=>c.checked=false);attach(take);state.textContent='Đang lưu bản ghi…';refresh()}
        try{await recapDB(id,{take,rev});if(current()&&d.revision===rev){d.saved=true;keep()}}catch{}
        if(active()&&d.revision===rev&&!live&&!busy)state.textContent=d.saved&&persistent?'Đã lưu trên máy. Em nghe lại và tự kiểm tra nhé.':'Bản ghi có thể mất khi tải lại. Hãy tải về để giữ bản sao.';
      };
      recorder.start();started=performance.now();busy=false;live=true;
      state.textContent='Đang thu. Bấm dừng khi nói xong. Tự dừng sau 3 phút.';refresh();
      timer=setInterval(()=>{
        const seconds=(performance.now()-started)/1000;
        el('clock').textContent=clock(seconds);
        if(seconds>=180)stop();
      },250);
    }catch(err){
      release();busy=live=false;
      if(!active())return;
      state.textContent=err.name==='NotAllowedError'?'Trình duyệt chưa cho phép dùng micro. Hãy kiểm tra quyền hoặc nhập bài nói.':'Chưa mở được micro. Em có thể nhập bài nói bên dưới.';
      refresh();
    }
  }
  function hidden(){if(document.hidden){stop();audio.pause()}}
  function dispose(){
    if(closed)return;
    closed=true;watch.disconnect();
    modal.removeEventListener('close',closeIfNeeded);
    window.removeEventListener('pagehide',dispose);
    document.removeEventListener('visibilitychange',hidden);
    stop();release();audio.pause();
    if(url)URL.revokeObjectURL(url);
    if(recapDispose===dispose)recapDispose=null;
  }
  const closeIfNeeded=()=>{if(!active())dispose()};
  const watch=new MutationObserver(closeIfNeeded);
  watch.observe(modal,{attributes:true,attributeFilter:['open'],childList:true});
  modal.addEventListener('close',closeIfNeeded);
  window.addEventListener('pagehide',dispose);
  document.addEventListener('visibilitychange',hidden);
  recapDispose=dispose;
  box.addEventListener('keydown',event=>{if(event.code==='Space')event.stopPropagation()});
  el('close').onclick=()=>modal.close();
  mic.onclick=()=>{if(live)stop();else if(!busy&&supported)begin()};
  draft.value=d.notes||'';
  draft.oninput=()=>{
    d.notes=draft.value;
    if(!url){d.done=false;d.checks=[];checks.forEach(c=>c.checked=false)}
    keep();refresh();
  };
  checks.forEach((check,i)=>{
    check.checked=!!d.checks?.[i];
    check.onchange=()=>{d.checks=checks.map(c=>c.checked);d.done=d.checks.every(Boolean)&&usable();keep();refresh()};
  });
  if(!supported)state.textContent='Không thể thu âm trong trình duyệt này. Em có thể nhập bài nói bên dưới.';
  audio.onerror=()=>{if(active()&&url)state.textContent='Máy không phát được bản ghi này. Em có thể tải bản ghi để nghe bằng ứng dụng khác.'};
  if(d.recordId){
    busy=true;
    Promise.resolve(recapAudio.get(d.recordId)||recapDB(d.recordId)).catch(()=>null).then(saved=>{
      if(!active())return;
      busy=false;
      if(saved?.take?.size&&saved.rev===d.revision){
        attach(saved.take);
        state.textContent=d.saved&&persistent?'Bản ghi gần nhất trên máy này. Thu lại sẽ thay bản ghi cũ.':'Hãy tải bản ghi về trước khi rời trang.';
      }else state.textContent='Không tìm thấy bản ghi trên máy. Em có thể thu lại hoặc nhập bài nói.';
      refresh();
    });
  }
  refresh();
}

'use strict';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const ic=name=>`<svg class="ico" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]||''}</svg>`;
const esc=x=>String(x??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function save(){
 try{localStorage.setItem(key,JSON.stringify(s))}catch{persistent=false}
 if($('#saveinfo').dataset.mode!==String(persistent)){
  $('#saveinfo').dataset.mode=String(persistent);$('#saveinfo').innerHTML=persistent?ic('CheckCheck')+'Đã lưu trên máy':ic('Info')+'Chỉ lưu trong phiên';
 }
}
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(noticeId);noticeId=setTimeout(()=>$('#toast').classList.remove('show'),3400)}
function popup(title,html,menu=false){
 modal.className=menu?'menu':'';
 modal.innerHTML=`<div class="dialoghead row between"><h2 id="modalTitle">${title}</h2><button class="box" data-act="close" aria-label="Đóng">${ic('X')}</button></div><div class="${menu?'navin':'content'}">${html}</div>`;modal.scrollTop=0;modal.setAttribute('aria-labelledby','modalTitle');if(!modal.open)modal.showModal()
}
// Keep the original answers, highlights and quiz attempts bound to the passages they refer to.
const key='bandwing.history.l10.b'+lessonNo+(lesson.enhanced?'.staff.plus1.':'.staff.v1.')+account,modal=$('#modal'),stage=$('#stage');
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}


const blank=()=>({answers:{},flags:[],high:{},scroll:[0,0],pane:0,seconds:0,graded:false,focus:0,runs:[],zoom:0});
let s={video:{},r:blank()},persistent=true,noticeId,page='',tickId,lastTick,pen='',undos=[],cited='';
try{const restored=JSON.parse(localStorage.getItem(key)||'{}');s={words:restored.words||{},speak:restored.speak||{},hist:restored.hist||null,video:restored.video||{},r:{...blank(),...restored.r}}}catch{persistent=false}
const r=s.r, answered=i=>!!r.answers[i]?.trim(), complete=()=>Q.filter((q,i)=>answered(i)).length;
const clean=a=>String(a??'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').replace(/[.!?,]$/,'');
const correct=i=>clean(r.answers[i])===clean(Q[i].ans),score=()=>Q.filter((q,i)=>correct(i)).length;
const button=(a,label,cls='btn flat',id='')=>`<button type="button" data-act="${a}" data-i="${id}" class="${cls}">${label}</button>`;
const ttl=meta.title;
function source(){
 if(page==='video')stage.querySelector('video')?.pause();
 popup('Nguồn bài học',`<p><b>Lịch sử 10 · Kết nối tri thức với cuộc sống</b></p><p>Chủ đề ${meta.unit}, Bài ${lessonNo}, trang ${meta.pages}.</p>
 <p>Phần Reading dịch sáu trích đoạn trong bài. Mỗi đoạn có số trang để em tra lại sách. Câu hỏi luyện thi và phần giải thích do Bandwing biên soạn.</p>
 <ul class="refs">${P.map((p,i)=>`<li><b>Đoạn ${i+1}</b><span>${p.topic}</span><span>tr. ${p.page}</span></li>`).join('')}</ul>
 <a href="${SGK}" target="_blank" rel="noopener">Mở Bài ${lessonNo} trên SGKVN</a> · <a href="https://sach-online.com/wp-content/uploads/SGK-Lich-su-10.pdf" target="_blank" rel="noopener">Xem sách PDF</a>
 <p class="muted">Video dùng kịch bản riêng dựa trên bài học, giọng đọc tiếng Anh tổng hợp và tranh minh họa bằng AI. Các hình tái hiện không phải ảnh hiện vật.</p>`);
}
function menu(){
 if(page==='video')stage.querySelector('video')?.pause();
 popup('History',`<div class="mini-nav">${button('home',ic('Landmark')+'Lịch sử 10 · Bài '+lessonNo)+button('reading',ic('BookOpen')+'Reading')+button('video',ic('Clapperboard')+'Học qua video')+button('words',ic('Layers3')+'Thẻ từ vựng')+button('hist',ic('ListChecks')+'Kiểm tra Sử')+button('speak',ic('Mic')+'Nói tóm tắt')+button('source',ic('BookMarked')+'Nguồn bài học')}</div>`,true)
}
function home(){
 const v=s.video;
 $('#intro').innerHTML=`<div><div class="kicker">${ic('Landmark')} Lịch sử 10 <span>/</span> Bài ${lessonNo}</div><h1>${ttl}</h1>
 <div class="chapters">${meta.labels.join(' <i></i> ')}</div></div><img class="mascot" src="/home/assets/scarf-dc594bc27ed5.webp" alt="">`;
 const route=(name,pic,icon,label,sub,meta,progress,cta)=>`<button type="button" class="route" data-act="${name}" aria-label="${label}">
 <div class="routeArt"><img src="${images[pic]}" alt=""><div class="tag">${ic(icon)} ${meta}</div></div>
 <div class="routeText"><h2>${label}</h2><p>${sub}</p>
 <div class="row between routeBottom"><span class="progress">${progress}</span><span class="btn primary">${cta}</span></div></div>
 </button>`
 stage.innerHTML=`<div class="routes">${route('reading',meta.art[0],'BookOpen','Reading',(lesson.enhanced?'Đọc trích đoạn SGK và tìm cách diễn đạt tương đương trong câu hỏi IELTS.':'Đọc bản dịch các đoạn trích từ SGK và làm bài theo dạng IELTS Reading.'),'6 đoạn · 9 câu',r.graded?ic('CircleCheck')+' Đúng '+score()+'/9 câu':complete()?complete()+'/9 câu đã làm':'True / False / Not Given · Điền từ',r.graded?'Xem bài chữa':complete()||r.seconds?'Đọc tiếp':'Làm bài')}
 ${route('video',meta.art[1],'Play','Học qua video','Nghe thuyết minh tiếng Anh với phụ đề song ngữ. Video sẽ dừng để hỏi sau mỗi phần.',clock(cues[11].end)+' · 3 câu',v.done?ic('CircleCheck')+' Đúng lần đầu '+v.score+'/3':v.frontier||v.popup?(v.passed||0)+'/3 câu đã qua':meta.subtitle,v.done?'Xem lại':v.frontier||v.popup?'Xem tiếp':'Xem video')}</div>
 <div class="row between note"><span>Kết nối tri thức với cuộc sống · Trang ${meta.pages}</span><button class="noteLink" data-act="source">${ic('BookMarked')} Đối chiếu SGK</button></div>`
}
function syncScroll(){if(page!=='reading')return;['#passage','#questions'].forEach((q,i)=>{const e=$(q);if(e?.clientHeight)r.scroll[i]=e.scrollTop})}
function clockTick(){
 const n=Date.now();if(document.hidden||modal.open||r.graded||page!=='reading'){lastTick=n;return}
 const delta=Math.floor((n-lastTick)/1000);if(delta>0){r.seconds+=delta;lastTick+=delta*1000;if($('#rtimer'))$('#rtimer').textContent=clock(r.seconds);if(r.seconds%3===0)save()}
}
function go(to,link=true){
 if(!['reading','video','home'].includes(to))to='home';
 if(modal.open)modal.close();clearInterval(tickId);leaveClips();syncScroll();save();cited='';pen='';
 page=to;
 document.querySelectorAll('.history-levels a').forEach(a=>a.hash=page==='video'?'#video':'');
 if(link&&(location.hash.slice(1)||'home')!==to){try{history.pushState(null,'','#'+to)}catch{}}
 document.body.dataset.view=page;
 $('#main').className=to==='reading'?'workbench':'wrap';
 $('#intro').innerHTML='';stage.innerHTML='';
 if(to==='home')home();
 if(to==='video'){
  $('#intro').innerHTML=`<div><div class="kicker">${ic('Clapperboard')} Lịch sử 10 <span>/</span> Bài ${lessonNo}</div><h1>Học qua video</h1><div class="chapters">${ttl}</div></div>${button('home',ic('Landmark')+'History','returnHome')}`
  renderClips()
 }
 if(to==='reading'){renderReading();lastTick=Date.now();tickId=setInterval(clockTick,500)}
 window.scrollTo(0,0)
}
const colors=['#ffea86','#9debc5','#ffcbe4'];
const textMap={};
function painted(k,txt){
 let buff='',active='',next;
 for(let j=0;j<txt.length;j++){
  next=r.high[k]?.[j]||'';
  if(next!==active){if(active)buff+='</mark>';if(next)buff+=`<mark style="background:${colors[+next-1]}">`;active=next}
  buff+=esc(txt[j]);
 }
 return buff+(active?'</mark>':'')
}
function ink(k,t){textMap[k]=t;return `<span data-ink="${k}" class="${cited===k?'cited':''}">${painted(k,t)}</span>`}
function applyPen(){
 if(!pen||page!=='reading')return;
 const selection=window.getSelection();if(!selection?.rangeCount||selection.isCollapsed)return;
 const range=selection.getRangeAt(0),updates=[];
 for(const span of $$('[data-ink]')){
  if(!range.intersectsNode(span))continue;
  const offset=(node,pos)=>{const part=document.createRange();part.selectNodeContents(span);part.setEnd(node,pos);return part.toString().length};
  const k=span.dataset.ink,txt=textMap[k],start=span.contains(range.startContainer)?offset(range.startContainer,range.startOffset):0,end=span.contains(range.endContainer)?offset(range.endContainer,range.endOffset):txt.length;
  if(end<=start)continue;
  const col=Array.from({length:txt.length},(_,i)=>r.high[k]?.[i]||0);col.fill(pen==='erase'?0:Number(pen),start,end);updates.push([span,k,col]);
 }
 if(updates.length){backup();selection.removeAllRanges();for(const [span,k,col] of updates){r.high[k]=col;span.innerHTML=painted(k,textMap[k])}save();toolstate()}
}
function backup(){undos.push(JSON.stringify(r.high));if(undos.length>45)undos.shift()}
function repaint(){for(const x of $$('[data-ink]'))x.innerHTML=painted(x.dataset.ink,textMap[x.dataset.ink]);toolstate();save()}
function toolstate(){
 $$('[data-act="pen"]').forEach(b=>b.setAttribute('aria-pressed',pen===b.dataset.i));
 if($('#hint'))$('#hint').textContent=pen?(pen==='erase'?'Quét phần cần xóa':'Quét chữ để tô màu'):'Chọn bút rồi quét chữ';
 if($('[data-act="undo"]'))$('[data-act="undo"]').disabled=!undos.length
}
function setPen(i){pen=pen===i?'':i;toolstate();if(pen)applyPen()}
function fontSize(){stage.style.setProperty('--fs',(18+r.zoom*2)+'px');save()}
function setPane(n,remember=true){
 if(remember)syncScroll();r.pane=n;$('.sheets').dataset.pane=n;$$('[data-act="pane"]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.i)===n));
 ['#passage','#questions'].forEach((sel,i)=>{const e=$(sel);if(e?.clientHeight)e.scrollTop=r.scroll[i]});save()
}
function passage(){
 return `<h2 class="passTitle">${meta.heading}</h2><div class="readingSupport">${button('words',ic('Layers3')+(lesson.enhanced?'12 từ và cụm từ':'12 thẻ từ vựng'),'rExtra')}${button('hist',ic('ListChecks')+'Kiểm tra Sử','rExtra')}</div>${P.map((p,i)=>`${p.name?`<h3 class="civil">${p.name}</h3>`:''}
 <article class="para"><div class="pmark"><b>${i+1}</b><span>tr. ${p.page}</span></div><p lang="en">${p.lines.map((line,j)=>ink('p'+i+'l'+j,line)).join(' ')}</p></article>`).join('')}<p class="bookline">Bản dịch trích đoạn · Lịch sử 10, Kết nối tri thức với cuộc sống, Bài ${lessonNo}.</p>`
}
function qNav(){
 return Q.map((q,i)=>`<button type="button" data-act="jump" data-i="${i}" aria-label="Câu ${i+1}${r.graded?(correct(i)?' đúng':' sai'):answered(i)?' đã làm':''}${r.flags.includes(i)?' có cờ':''}" class="num ${r.flags.includes(i)?'flagged':''} ${r.graded?correct(i)?'yes':'no':answered(i)?'filled':''}" aria-current="${r.focus===i}">${i+1}</button>`).join('')
}
function qUpdate(){
 $('#qnav').innerHTML=qNav();$('#howmany').textContent=r.graded?'Đúng '+score()+'/'+Q.length:complete()+'/'+Q.length+' câu';
}
function feedback(i){
 const q=Q[i],p=P[q.p],a=r.answers[i];
 return `<div class="explain ${correct(i)?'right':'wrong'}">
 <div class="state">${ic(correct(i)?'CircleCheck':'CircleX')} ${correct(i)?'Chính xác':(answered(i)?'Em chọn '+esc(a):'Bỏ trống')+' · Đáp án đúng'} <b>${q.ans}</b></div>
 <button class="citation" data-act="locate" data-i="${i}"><strong>Đoạn ${q.p+1} · SGK tr. ${p.page} ${ic('TextSearch')}</strong><span lang="en">${p.lines[q.l]}</span></button>
 <div class="mapping" lang="en">${q.pair}</div><p>${q.why}</p></div>`
}
function qHtml(i){
 const q=Q[i],picked=r.answers[i],done=r.graded,flag=r.flags.includes(i),gap=q.q.includes('___'),phrases=q.q.split('___');
 return `<div class="q" id="q${i}">
 <div class="stem"><b class="order">${i+1}</b><div lang="en">${ink('q'+i,phrases[0])}${gap?`<input type="text" aria-label="Điền câu ${i+1}" data-q="${i}" maxlength="56" class="blank" value="${esc(picked)}" ${done?'readonly':''} autocomplete="off" spellcheck="false">${ink('tail'+i,phrases[1])}`:''}</div><button class="flag" data-act="flag" aria-label="Đánh dấu câu ${i+1}" data-i="${i}" aria-pressed="${flag}">${ic('Flag')}</button></div>
 ${gap?'':`<div class="opts">${['TRUE','FALSE','NOT GIVEN'].map(v=>`<label class="opt ${picked===v?'selected':''} ${done&&q.ans===v?'right':done&&picked===v?'wrong':''}"><input data-q="${i}" type="radio" name="answer${i}" value="${v}" ${picked===v?'checked':''} ${done?'disabled':''}><span>${v}</span></label>`).join('')}</div>`}
 ${done?feedback(i):''}</div>`
}
function questions(){
 return `${r.graded?`<div class="gradecard"><b>Đúng ${score()}/${Q.length}</b><span>Sai ${complete()-score()} · Bỏ trống ${Q.length-complete()}</span><p>Chạm vào dẫn chứng để xem câu tương ứng trong bài đọc.</p><div class="reviewMore">${button('hist',ic('ListChecks')+'Kiểm tra Sử','btn flat')}${button('video',ic('Play')+'Học qua video','btn primary')}</div>${r.runs.length>1?`<small>Lần đầu ${r.runs[0].score}/9 · Lần gần nhất ${score()}/9</small>`:''}</div>`:''}
 <div class="instructions" lang="en"><b>Questions 1–5</b>Do the following statements agree with the information given in the passage?
 <dl><dt>TRUE</dt><dd>if the statement agrees with the information</dd><dt>FALSE</dt><dd>if the statement contradicts the information</dd><dt>NOT GIVEN</dt><dd>if there is no information on this</dd></dl></div>
 ${[0,1,2,3,4].map(qHtml).join('')}
 <div class="instructions" lang="en"><b>Questions 6–9</b>Complete the sentences below. Choose <strong>NO MORE THAN TWO WORDS</strong> from the passage for each answer.</div>
 ${[5,6,7,8].map(qHtml).join('')}
 <div class="row between endQ">${button('home','Về History','subtle')}${r.graded?button('video','Học qua video','btn primary'):button('submit','Nộp bài','btn primary')}</div>`
}
function renderReading(){
 stage.innerHTML=`<section class="readTop">
 <div class="meta row">${button('home',ic('ChevronLeft')+' History','tohome')}<span>Reading <i>/</i> Sử 10 · Bài ${lessonNo}</span></div>
 <nav id="qnav" aria-label="Chọn câu">${qNav()}</nav>
 <div class="actions row"><span id="howmany"></span><span class="row timer">${ic('Clock3')}<span id="rtimer">${clock(r.seconds)}</span></span>${r.graded?button('retry','Làm lại','btn primary'):button('submit','Nộp bài','btn primary')}</div></section>
 <div class="tools"><span class="toolLabel">${ic('Highlighter')} Bút tô</span>${colors.map((c,i)=>`<button data-act="pen" data-i="${i+1}" class="pen" aria-label="Bút ${['vàng','xanh','hồng'][i]}" style="--swatch:${c}"><i></i></button>`).join('')}
 ${button('pen',ic('Eraser')+'<span>Tẩy</span>','tool','erase')}${button('undo',ic('Undo2')+'<span>Hoàn tác</span>','tool')}${button('clear','Xóa tô','tool del')}
 <small id="hint"></small><div class="toolsR">${button('font','Aa','tool')+button('source',ic('BookMarked')+'<span>SGK</span>','tool')}</div></div>
 <nav class="mobileTabs">${button('pane','Bài đọc','pane',0)+button('pane','Câu hỏi','pane',1)}</nav>
 <section class="sheets"><div class="sheet textSheet"><div class="sheetLabel">Bài đọc <span>6 đoạn · ${meta.len} từ</span></div><div class="scroller" id="passage" tabindex="0" aria-label="Bài đọc tiếng Anh">${passage()}</div></div>
 <div class="sheet questionSheet"><div class="sheetLabel">Câu hỏi <span>${r.graded?'Xem bài chữa':'Bandwing biên soạn'}</span></div><div class="scroller" id="questions" tabindex="0" aria-label="Câu hỏi Reading">${questions()}</div></div></section>`;
 toolstate();qUpdate();fontSize();setPane(r.pane,false);
 for(const el of $$('.scroller'))el.addEventListener('scroll',()=>{syncScroll();save()},{passive:true});
 const titles={undo:'Hoàn tác',font:'Đổi cỡ chữ',source:'Nguồn SGK',erase:'Tẩy'};
 $$('.tool').forEach(b=>{const t=titles[b.dataset.i]||titles[b.dataset.act];if(t){b.title=t;b.setAttribute('aria-label',t)}})
}


function jump(i){
 if(!$('#questions'))return;
 r.focus=i;setPane(1);qUpdate();const box=$('#questions'),target=$('#q'+i);box.scrollTop+=target.getBoundingClientRect().top-box.getBoundingClientRect().top-12;
 if(!r.graded)target.querySelector('input.blank')?.focus({preventScroll:true});save()
}
function locate(i){
 r.focus=i;setPane(0);qUpdate();const q=Q[i],box=$('#passage');cited='p'+q.p+'l'+q.l;
 $$('.cited').forEach(t=>t.classList.remove('cited'));const t=$('[data-ink="'+cited+'"]');t.classList.add('cited');
 box.scrollTop+=t.getBoundingClientRect().top-box.getBoundingClientRect().top-80;save()
}
function submit(){
 const n=Q.length-complete();if(r.graded)return;
 popup(n?'Còn '+n+' câu chưa làm':'Nộp bài Reading?',`<p>${n?'Câu chưa làm sẽ được tính là bỏ trống.':'Em đã trả lời đủ '+Q.length+' câu.'}${r.flags.length?' Còn '+r.flags.length+' câu đang gắn cờ.':''}</p><div class="bot">${button(n||r.flags.length?'resume':'close',n?'Làm tiếp':r.flags.length?'Xem câu gắn cờ':'Quay lại')}${button('grade',n?'Vẫn nộp bài':'Xác nhận nộp','btn primary')}</div>`)
}
function grade(){
 if(r.graded||page!=='reading')return;clockTick();modal.close();clearInterval(tickId);
 r.graded=true;r.runs.push({seconds:r.seconds,answers:{...r.answers},score:score()});r.pane=1;r.scroll=[0,0];r.focus=0;pen='';save();renderReading()
}
function retry(){if(page!=='reading'||!r.graded)return;
 const {runs,zoom}=r;Object.assign(r,blank(),{runs,zoom});undos=[];pen='';cited='';save();renderReading();lastTick=Date.now();clearInterval(tickId);tickId=setInterval(clockTick,500)
}
const actions={
 words:()=>openWords(),hist:()=>openHistoryQuiz(),speak:()=>openSpeech(),home:()=>go('home'),reading:()=>go('reading'),video:()=>go('video'),menu,source,close:()=>modal.close(),pane:i=>setPane(+i),jump:i=>jump(+i),
 flag:(i,b)=>{i=+i;if(r.flags.includes(i))r.flags=r.flags.filter(x=>x!==i);else r.flags.push(i);b.setAttribute('aria-pressed',r.flags.includes(i));qUpdate();save()},
 font:()=>{r.zoom=r.zoom===2?0:r.zoom+1;fontSize()},pen:setPen,
 undo:()=>{if(undos.length){r.high=JSON.parse(undos.pop());repaint()}},clear:()=>{backup();r.high={};repaint()},
 submit,grade,retry,locate:i=>locate(+i),resume:()=>{modal.close();jump(complete()!==Q.length?Q.findIndex((_,i)=>!answered(i)):r.flags[0])}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(!b||!b.isConnected||b.disabled||b.closest('.vid-layout'))return;const fn=actions[b.dataset.act];if(typeof fn==='function')fn(b.dataset.i,b)
});
document.addEventListener('input',e=>{
 const el=e.target;if(page!=='reading'||r.graded||!el.matches('[data-q]'))return;const i=+el.dataset.q;
 r.answers[i]=el.value;r.focus=i;if(el.type==='radio')$$('#q'+i+' .opt').forEach(t=>t.classList.toggle('selected',t.querySelector('input').checked));qUpdate();save()
})
document.addEventListener('keydown',e=>{
 if(page!=='reading'||modal.open)return;
 if(e.key==='Enter'&&e.target.matches('.blank')&&!r.graded&&+e.target.dataset.q<Q.length-1){e.preventDefault();jump(+e.target.dataset.q+1)}
 if(e.key==='Escape'){pen='';toolstate()}
})
document.addEventListener('pointerup',e=>{if(e.target.closest('.scroller')&&pen)requestAnimationFrame(applyPen)})
document.addEventListener('pointerdown',e=>{if(e.target.closest('[data-act="pen"]')&&!window.getSelection().isCollapsed)e.preventDefault()})
window.addEventListener('pagehide',()=>{syncScroll();save()});
document.addEventListener('visibilitychange',()=>{lastTick=Date.now();save()})
const route=()=>['reading','video'].includes(location.hash.slice(1))?location.hash.slice(1):'home';
window.addEventListener('popstate',()=>{if(route()!==page)go(route(),false)});
window.addEventListener('hashchange',()=>{if(route()!==page)go(route(),false)});
$('#hamb').innerHTML=ic('Menu');$('.source').innerHTML=ic('BookMarked')+'<span>Nguồn SGK</span>';
$('#flakes').innerHTML=Array.from({length:45},()=>{const size=1+Math.random()*2.8;return `<i style="width:${size}px;height:${size}px;left:${Math.random()*100}%;opacity:${.23+Math.random()*.55};animation-duration:${11+Math.random()*17}s;animation-delay:${-Math.random()*28}s"></i>`}).join('');
go(route(),false);


document.body.dataset.lesson=lessonNo;
const levels=document.createElement('nav');
levels.className='history-levels';
levels.setAttribute('aria-label','Chọn phiên bản bài học');
for(const advanced of [true,false]){
 const a=document.createElement('a');
 a.textContent=advanced?'Nâng cao':'Bản trước';
 a.href='?bai='+lessonNo+(advanced?'':'&ban=cu');
 if(advanced===lesson.enhanced)a.setAttribute('aria-current','page');
 a.onclick=()=>{if(page==='video')stage.querySelector('video')?.pause()};
 levels.append(a);
}
document.querySelector('.staff-nav').after(levels);
const syncLevels=()=>{
 for(const a of levels.children)a.hash=location.hash==='#video'?'#video':'';
};
levels.addEventListener('pointerdown',syncLevels);
levels.addEventListener('focusin',syncLevels);
syncLevels();
if(Object.keys(lesson.titles).length>1){
  const picker=document.createElement('nav');
  picker.className='lesson-picker';picker.setAttribute('aria-label','Chọn bài Lịch sử 10');
  for(const n of Object.keys(lesson.titles)){
    const a=document.createElement('a');a.setAttribute('href','?bai='+n+(lesson.enhanced?'':'&ban=cu'));
    a.title=lesson.titles[n];a.textContent='Bài '+n;
    if(Number(n)===lessonNo)a.setAttribute('aria-current','page');
    picker.appendChild(a)
  }
  document.querySelector('.branding').after(picker)
}

}