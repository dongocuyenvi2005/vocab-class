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
const updated=new URLSearchParams(location.search).get('video')!=='original';
if(updated){
 const extra=lesson.extras[lessonNo];
 lesson.quiz=lesson.quiz.map((q,i)=>({...q,...extra.quiz[i]}));
 if(lessonNo===8){
   lesson.cues.splice(20,8,...extra.cues);
   lesson.extract=extra.extract;
   lesson.chapters[3].label='Work and Society';
   lesson.quiz.slice(6).forEach(q=>q.label='Work and Society');
 }
}
const {P,Q,cues,images,SGK,meta}=lesson;
for(const item of lesson.bank)item.ref=item.ref?.replace(/ · Video .*/,'');
for(const card of lesson.cards)if(card[5]?.startsWith('Video')){
  const cue=cues.find(c=>c.en.toLowerCase().includes(card[0].toLowerCase()));
  card[5]=cue?'Video · '+Math.floor(cue.start/60)+':'+String(Math.floor(cue.start%60)).padStart(2,'0'):'Mở rộng · Bài '+lessonNo;
}
document.title='Bài '+lessonNo+' · History | Bandwing IELTS';
let vidExit;
function leaveClips() { if (vidExit) vidExit(); vidExit=null; }

// Photos are independent of the protected sound track. All times use the film clock.
const catalogue={"robotics0":["Industrial robots","Unsplash","uns","https://unsplash.com/s/photos/industrial-equipment"],"wind0":["Wind power","Unsplash","uns","https://unsplash.com/id/foto/pemandangan-udara-ladang-angin-di-pegunungan-ONqPy75u5z0"],"pc4":["ENIAC · Aberdeen","U.S. Army","pd","https://commons.wikimedia.org/wiki/File:Eniac_Aberdeen.jpg"],"pc0":["ENIAC","U.S. Army","pd","https://commons.wikimedia.org/wiki/File:Classic_shot_of_the_ENIAC_%28full_resolution%29.jpg"],"desk1":["Personal computer","Yuheng Ouyang","uns","https://unsplash.com/photos/an-old-computer-sitting-on-top-of-a-desk-okgMMgpliIk"],"printer1":["3D printer","Unsplash","uns","https://unsplash.com/photos/a-close-up-of-a-machine-that-is-making-something-vAaMI6vb42M"],"worker0":["Warehouse","Unsplash","uns","https://unsplash.com/es/fotos/un-hombre-con-chaleco-reflectante-camina-por-el-pasillo-del-almacen-xUtvskxxrFc"],"chip1":["Microchip","Unsplash","uns","https://unsplash.com/photos/close-up-of-a-computer-chip-on-a-blue-circuit-board-b8YJ_OA2Ub4"],"net0":["Network cables","Unsplash","uns","https://unsplash.com/pt-br/fotografias/dispositivo-eletronico-preto-e-cinza-uq5RMAZdZG4"],"ankor4":["Angkor Wat · Cambodia","Jakub Hałun","sa","https://commons.wikimedia.org/wiki/File:20171126_Angkor_Wat_4701_DxO.jpg"],"carve3":["Angkor Wat · Relief","Pierre André Leclercq","sa","https://commons.wikimedia.org/wiki/File:Angkor_Wat.-_Battle_of_Devas_and_Asuras_%283%29.jpg"],"buddha5":["Borobudur · Indonesia","Michael Gunther","sa","https://commons.wikimedia.org/wiki/File:Borobudur_Upper_Terrace_0993.jpg"],"rice7":["Mai Châu · Vietnam","Jean-Baptiste NORE","uns","https://unsplash.com/photos/a-wooden-platform-in-a-field-with-mountains-in-the-background-NI-nrcVHXvE"],"paddy0":["Rice harvest · Vietnam","Debbie Molle","uns","https://unsplash.com/photos/person-wearing-hat-picking-paddy-plant-88KyqUHLVlc"],"ins0":["Cham Museum · Đà Nẵng","Jean-Pierre Dalbéra","by2","https://commons.wikimedia.org/wiki/File:Inscriptions_%28mus%C3%A9e_Cham%2C_Da_Nang%29_%284394713255%29.jpg"],"sculpt4":["Mỹ Sơn E1 · Pedestal","Daderot","cc0","https://commons.wikimedia.org/wiki/File:Pedestal%2C_My_Son_E1%2C_view_4%2C_7th_century%2C_Quang_Nam_-_Museum_of_Cham_Sculpture_-_Danang%2C_Vietnam_-_DSC01721.JPG"],"bronze4":["Đông Sơn · Drum detail","Gary Todd","cc0","https://commons.wikimedia.org/wiki/File:Dong_Son_Bronze_Drum_17.jpg"],"dong7":["Bronze drums · Hà Nội","Daderot","cc0","https://commons.wikimedia.org/wiki/File:Bronze_drums_-_National_Museum_of_Vietnamese_History_-_Hanoi%2C_Vietnam_-_DSC05557.JPG"],"chamt0":["Mỹ Sơn · Vietnam","Jean-Pierre Dalbéra","by2","https://commons.wikimedia.org/wiki/File:Les_Temples_Cham_de_My_Son_%284399060825%29.jpg"],"delta0":["Mekong Delta · Vietnam","The Erica Chang","by3","https://commons.wikimedia.org/wiki/File:Mekong_Delta%2C_Vietnam_-_panoramio_%283%29.jpg"],"aureus0":["Roman aureus · Comparison only","АНО «Международный нумизматический клуб»","sa","https://commons.wikimedia.org/wiki/File:INC-1833-a_%D0%90%D1%83%D1%80%D0%B5%D1%83%D1%81_%D0%90%D0%BD%D1%82%D0%BE%D0%BD%D0%B8%D0%BD_%D0%9F%D0%B8%D0%B9_%D0%BE%D0%BA._153-154_%D0%B3%D0%B3._%28%D0%B0%D0%B2%D0%B5%D1%80%D1%81%29.png"]};
const licence={by2:['CC BY 2.0','https://creativecommons.org/licenses/by/2.0/'],by3:['CC BY 3.0','https://creativecommons.org/licenses/by/3.0/'],sa:['CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'],cc0:['CC0','https://creativecommons.org/publicdomain/zero/1.0/'],uns:['Unsplash','https://unsplash.com/license'],pd:['Public domain','']};
const photoURL=id=>'/history-v1/photos/'+id+'.webp';
const board=[29,134,380,241],temple=[31,131,447,247],writing=[34,131,368,250],relief=[553,140,287,190],craft=[43,128,353,250];
// Each shot starts at a cue or at an offset from it. Inset positions match the 960 x 480 master.
const reel={
8:[
 [0,'robotics0',4.25,'What can you tell from the arm alone?'],
 [2,'chip1',3.7,'The Digital Revolution'],
 [5,'wind0',0,'Another source of energy',7.7],
 
 [8,'pc4',5.8,'Who used to do the calculations?'],
 [9,'pc0',0,board],
 [10,'desk1',5.8,'A computer for one person'],
 [11,'net0',0,'How does information travel?',5],
 [12,'robotics0',4.6,'Watch the same movement repeat.'],
 [15,'robotics0',0,board],
 [16,'chip1',3.5,'What changed in the 21st century?'],
 [17,'net0',4.9,'Connecting machines'],
 
 [19,'net0',3.8,'From a sensor to a computer'],
 [21,'chip1',3.7,'What does the model do?'],
 [22,'printer1',4.1,'Watch the nozzle. How is the object built?'],
 
 [26,'worker0',3.45,'What else do we need to measure?'],
 [27,'robotics0',0,board],
 [28,'worker0',4.85,'How might the job change?'],
 [30,'net0',4.7,'Ideas can travel through the same networks.'],
 [31,'worker0',0,'What changed for workers?',6.6]
],
10:[
 [0,'ankor4',0,temple],[1,'carve3',3.1,'Look closely at the figures.'],
 [5,'rice7',3.1,'What does a village depend on?'],
 [6,'paddy0',2.9,'At harvest time'],
 [8,'ins0',2.6,'What do the marks record?'],
 [10,'ankor4',0,board],[11,'buddha5',0,temple],
 [12,'paddy0',4.4,'What if the harvest fails?'],
 [13,'rice7',4.2,'Why protect the crop?'],[14,'paddy0',0,board],
 [16,'buddha5',0,board],
 [20,'ins0',0,writing],[23,'ins0',0,writing],
 [28,'ankor4',7.2,'Look at the whole building.'],[28,'carve3',0,relief,7.2],
 [29,'ankor4',4.9,'Architecture'],[29,'carve3',0,relief,4.9],
 [30,'carve3',4.1,'Look at the carved surface.'],
 [31,'dong7',3.8,'Bronze casting in Vietnam'],
 [32,'bronze4',0,[43,127,331,219]],
 [33,'buddha5',5.45,'What did builders adapt?'],
 [34,'ankor4',0,board],[35,'carve3',0,temple]
],
11:[
 [0,'dong7',5.79,'What can an object tell us?'],[0,'sculpt4',8.44,'A closer look at the carving',5.79],
 [2,'rice7',0,board],[3,'paddy0',5.3,'Why grow rice here?'],[5,'rice7',3.35,'How does the water reach each field?'],
 
 [10,'bronze4',0,craft],[11,'dong7',4.9,'How were the drums made?'],
 [13,'bronze4',3.6,'A musical instrument'],
 [15,'dong7',4.15,'One object, several questions'],
 [16,'chamt0',4.6,'Along the central coast'],[17,'chamt0',0,board],
 [18,'paddy0',3.99,'Rice on the river plains'],
 [20,'ins0',0,'Writing on stone',6.75],
 [21,'sculpt4',0,[40,127,386,188]],[21,'chamt0',0,[568,132,355,246],5.2],
 [22,'sculpt4',0,[40,127,386,188]],[23,'chamt0',0,[33,134,425,245]],
 [24,'delta0',0,board],[25,'paddy0',0,'Rice in the fields',5.2],
 [26,'delta0',4.26,'A waterway today'],
 [28,'aureus0',3.55,'For comparison only · This is a different coin.'],
 [31,'chamt0',2.35,'Champa · Central Vietnam'],[31,'delta0',4.4,'Funan · The lower Mekong',2.35]
]
};
const shots=updated&&lessonNo===8?reel[8].filter(([i])=>i<20||i>27).concat([[24,'worker0',3.4,'How did the demand for skills change?']]):reel[lessonNo];
const credits=[...new Set(shots.map(r=>r[1]))];
function listCredits(){
 return '<h3>Ảnh trong video</h3><p>Ảnh được thu nhỏ, cắt khung và chú thích khi trình chiếu. Ảnh phong cảnh và sản xuất hiện đại giúp hình dung bối cảnh. Sơ đồ và tranh tái hiện chỉ dùng để minh họa.</p>'+
 credits.map(id=>{const [name,by,lic,url]=catalogue[id], [label,href]=licence[lic];
 return '<p><a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(name)+'</a> · '+esc(by)+' · '+(href?'<a target="_blank" rel="noopener noreferrer" href="'+href+'">'+label+'</a>':label)+'</p>'}).join('');
}
// Pause boundaries measured on the spoken track, relative to the original chapter cues.
const breaks={
8:{0:3.89,5:2.83,6:5.71,7:8,8:5.83,10:5.8,11:[1.81,4.69],13:7.41,16:5.82,17:5.05,19:5.08,21:5.32,23:4.73,24:6.87,25:5.23,28:7.33,29:6.46,30:5.35},
10:{12:4.37,14:3.87,15:3.99,16:5.55,17:7.07,18:6.88,20:3.15,21:5.15,23:5.49,25:5.69,26:4.24,27:6.01,28:[3.24,7.27],29:4.91,35:2.49},
11:{0:3.86,4:6.29,6:4.35,7:5.3,9:3.56,10:3.84,11:4.9,12:3.84,14:4.5,16:5.32,18:3.99,19:5.66,20:7.01,21:3.75,22:6.17,23:6.29,25:5.12,26:4.26,27:6.5,28:3.62,29:5.26,30:5.46,31:4.17}
}[lessonNo];
if(updated&&lessonNo===8){
 for(let j=20;j<=27;j++)delete breaks[j];
 Object.assign(breaks,{24:7.52,25:5.45,26:2.82,27:3.67});
}
const captionRows=cues.map(({en,vi,start},i)=>{
 const whole=[{en,vi,start}];
 if(!breaks[i])return whole;
 const marks=[0].concat(breaks[i]),split=s=>s.split(/(?<=[.?!])\s+/);
 const a=split(en),b=split(vi);
 if(lessonNo===11&&i===30)for(const t of [a,b])t.splice(0,2,t.slice(0,2).join(' '));
 if(a.length!==marks.length||b.length!==marks.length)return whole;
 return marks.map((offset,j)=>({start:start+offset,en:a[j],vi:b[j]}));
});
function mountPhotoStage(screen){
 const stage=document.createElement('div');stage.className='bw-film';stage.setAttribute('aria-hidden','true');screen.append(stage);
 const cache=new Map(),rows=cues.map(()=>[]);
 function preload(id){
   if(!cache.has(id)){
     const img=new Image();img.decoding='async';img.src=photoURL(id);cache.set(id,img)
   }
   return cache.get(id);
 }
 for(const [i,id,end,place,from=0,tag] of shots){
   const wrap=document.createElement('div'),label=document.createElement('div');
   const full=typeof place==='string';
   wrap.className='bw-shot '+(full?'bw-wide':'bw-inset')+(id==='aureus0'?' bw-coin':'');
   if(!full){let [x,y,w,h]=place;Object.assign(wrap.style,{left:x/9.6+'%',top:y/4.8+'%',width:w/9.6+'%',height:h/4.8+'%'})}
   label.textContent=tag||catalogue[id][0];label.className='bw-label';
   if(full){const title=document.createElement('strong');title.textContent=place;wrap.append(title)}
   if(full||tag||id==='chamt0'&&i===21)wrap.append(label);
   if(!full&&(place===temple||id==='bronze4'&&i!==14)){
     const focus=document.createElement('i');focus.className='bw-focus'+(id==='bronze4'?' bw-drum':'');
     wrap.append(focus);
   }
   rows[i].push({wrap,id,from:+from,end:end||Infinity});
 }
 let prev=-1,latest=0;
 return function update(i,offset){
   latest=offset;
   if(i!==prev){
     prev=i;stage.replaceChildren();
     for(const {id,wrap} of rows[i]){
       const image=preload(id);
       if(!wrap.querySelector('img')){
         const copy=image.cloneNode();
         copy.onload=()=>{if(screen.isConnected&&i===prev)update(i,latest)};
         wrap.prepend(copy);
       }
       wrap.hidden=true;stage.append(wrap);
     }
     for(const shot of rows[i+1]||[])preload(shot.id);
   }
   for(const {id,wrap,from,end} of rows[i]){
     const img=wrap.firstElementChild,hide=offset<from||offset>=end||!img.complete||!img.naturalWidth;
     if(wrap.hidden!==hide)wrap.hidden=hide;
   }
 };
}

function renderClips() {
  leaveClips();
  const d=s.video||(s.video={});
  const quiz=lesson.quiz;
  const total=cues[cues.length-1].end;
  const fresh=()=>({time:0,frontier:0,passed:0,first:[],score:0,done:false,popup:false,at:null,choice:null});
  for (const [k,v] of Object.entries(fresh())) if(d[k]===undefined)d[k]=v;
  d.attempts ||= [];
  d.speed ||= 1.1;
  if(!d.bilingualV1){d.sub='both';d.bilingualV1=true;}
  d.sub ||= 'both';
  d.frontier=Math.max(d.time,d.frontier);
  const stamps=lesson.chapters;
  stage.innerHTML=`<div class="vid-layout">
    <div class="vid-player">
      <div class="vid-main">
        <div class="vid-screen">
          <video playsinline preload="auto" disablepictureinpicture disableremoteplayback controlslist="nofullscreen noremoteplayback" aria-label="${meta.heading}"></video>
          <button type="button" class="vid-big" aria-label="Phát video">${ic('Play')}</button>
        </div>
        <div class="vid-captions" lang="en"><small class="hp-silent" lang="vi" hidden>Đọc tư liệu · SGK tr. 70–74 · Không có lời đọc</small><b></b><span lang="vi"></span></div>
        <div class="vid-bar">
          <input class="vid-range" type="range" min="0" max="${total}" step=".1" value="${d.time}" aria-label="Vị trí video">
          <div class="vid-controls">
            <button type="button" class="vid-toggle" aria-label="Phát video">${ic('Play')}</button>
            <button type="button" class="vid-rewind" title="Nghe lại câu" aria-label="Nghe lại câu">${ic('RotateCcw')}</button>
            <span class="vid-time"></span>
            <button type="button" class="vid-sound" aria-label="Tắt tiếng">${ic('Volume2')}</button>
            <select class="vid-speed" aria-label="Tốc độ">${[0.75,1,1.1,1.25,1.5].map(n=>`<option value="${n}">${n}×</option>`).join('')}</select>
            <select class="vid-langs" aria-label="Phụ đề"><option value="both">Anh – Việt</option><option value="en">Tiếng Anh</option><option value="none">Tắt phụ đề</option></select>
          </div>
        </div>
        <div class="vid-error" role="alert" hidden>Chưa phát được video. <button type="button" class="btn flat">Tải lại</button></div>
      </div>
      <div class="vid-cover" hidden><section class="vid-dialog" role="dialog" aria-label="Kiểm tra sau khi nghe"></section></div>
      <button type="button" class="vid-full" aria-label="Phóng to">${ic('Maximize')}</button>
    </div>
    <aside class="vid-aside">
      <div class="row between"><h3 lang="en">Chapters</h3><b class="vid-count"></b></div>
      <p class="muted">7 câu trắc nghiệm và 4 ý đúng/sai dựa trên tư liệu. Trả lời đúng để xem tiếp.</p>
      <div class="vid-steps">${stamps.map((ch,i)=>`<button type="button" data-jump="${i}"><img alt="" src="${esc(ch.thumb||images[ch.img])}"><span><span lang="en">${esc(ch.label)}</span><small>${clock(ch.from)} · <span></span></small></span></button>`).join('')}</div>
      <p class="vid-result"></p>
    </aside>
  </div>`;
  const root=stage.querySelector('.vid-layout'), el=name=>root.querySelector('.vid-'+name);
  const player=el('player'), v=root.querySelector('video'), dialog=el('dialog'), cover=el('cover'), seek=el('range');

  const showPhotos=mountPhotoStage(el('screen'));
  const layers=el('screen').querySelector('.bw-film');
  function fitFilm(){
    const w=v.clientWidth,h=v.clientHeight;
    if(w&&h){layers.style.width=Math.min(w,h*2)+'px';layers.style.height=Math.min(h,w/2)+'px';}
  }
  const resize=new ResizeObserver(fitFilm);resize.observe(v);fitFilm();
  let captionNow=null;
  const steps=Array.from(el('steps').querySelectorAll('button'));
  let savedAt=0, cue=-1, mark=-1, alive=true, frame=0, storedOverflow=null, nativeActive=false;
  const limit=()=>quiz[d.at===null?d.passed:d.at]?.to??total;
  const persist=(force=false)=>{
    if (!alive||s.video!==d) return;
    const now=Date.now();
    if(force||now-savedAt>750){save();savedAt=now;}
  };
  function status(){
    el('count').textContent=d.passed+' / '+quiz.length;
    el('result').textContent='Đúng ngay lần đầu  '+d.score+'/'+quiz.length;
    steps.forEach((b,i)=>{
      const passed=d.passed>=stamps[i].upto, active=stamps.findIndex(ch=>d.time<ch.from-.02);
      b.disabled=d.popup||d.done||d.frontier+.01<stamps[i].from;
      b.classList.toggle('vid-current',!d.done&&(d.at!==null?Math.min(3,Math.floor(d.at/2)):(active===-1?stamps.length:active)-1)===i);
      b.querySelector('small span').textContent=passed?'Đã xong':d.popup&&i===Math.min(3,Math.floor(d.at/2))?'Đang trả lời':d.frontier+.01<stamps[i].from?'Chưa mở':b.classList.contains('vid-current')?'Đang học':'Xem lại';
    });
  }
  function position(){
    seek.value=d.time;
    el('time').textContent=clock(d.time)+' / '+clock(total);
    const index=cues.findIndex(c=>c.end>d.time+.0001), i=index<0?cues.length-1:index;
    if(cue!==i||captionNow===null){
      const readingNow=updated&&lessonNo===8&&i>=20&&i<=23,cap=el('captions');
      cap.hidden=!readingNow&&d.sub==='none';
      cap.querySelector('span').hidden=!readingNow&&d.sub!=='both';
      cap.querySelector('.hp-silent').hidden=!readingNow;
    }
    cue=i;
    showPhotos(i,d.time-cues[i].start);
    const current=captionRows[i].reduce((last,c)=>c.start<=d.time?c:last,captionRows[i][0]);
    if(captionNow!==current){
      captionNow=current;
      el('captions').querySelector('b').textContent=current.en;
      el('captions').querySelector('span').textContent=current.vi;
    }
    const n=stamps.filter(ch=>d.time+.02>=ch.from).length;
    if(n!==mark){mark=n;status();}
  }
  function refreshPlay(){
    el('big').hidden=!v.paused||!!v.error||d.time>.1;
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
        <h3>Đã hoàn thành ${quiz.length} câu và nhận định</h3>
        <p>Đúng ngay lần đầu <b>${d.score}/${quiz.length}</b> · Lượt học ${d.attempts.length}</p>


        <div class="row"><button type="button" class="btn primary" data-video-action="read">Reading</button><button type="button" class="btn flat" data-video-action="practice">Luyện giữa kỳ II</button>
        <button type="button" class="btn flat" data-video-action="reset">${ic('RotateCcw')} Xem lại từ đầu</button></div>`;
    } else {
      const i=d.at,q=quiz[i], answered=d.choice!==null, yes=d.choice===q.key, hint=!!dialog.querySelector('details[open]');
      const passage=q.tf?lesson.extract:null;
      dialog.innerHTML=`<div class="vid-kicker">${esc(q.label)} · ${passage?'True / False · '+(i-6)+'/4':'Câu '+(i+1)+'/7'}</div>
        ${passage?`<div class="vid-source" lang="en">${esc(passage.en)}<small lang="vi">${updated&&lessonNo===8?'Biên soạn':'Lược dịch'} theo SGK tr. ${esc(passage.page)}</small></div>`:''}
        <h3 lang="en">${esc(q.q)}</h3>
        <details ${hint?'open':''}><summary>${passage?'Dịch tư liệu và nhận định':'Dịch câu hỏi'}</summary>${passage?`<span>${esc(passage.vi)}</span>`:''}${esc(q.vi)}</details>
        <div class="vid-options">${q.options.map((o,k)=>`<button type="button" data-answer="${k}" lang="en" ${answered?'disabled':''} class="${d.choice===k?(yes?'vid-yes':'vid-no'):''}"><b>${'ABCD'[k]}</b>${esc(o)}</button>`).join('')}</div>
        ${answered?`<p class="vid-why" role="status"><b>${yes?'Chính xác!':'Chưa đúng.'}</b> ${esc(q.why)}<small>SGK Lịch sử 10 · Bài ${lessonNo} · tr. ${esc(q.ref)}</small></p>`:''}
        <div class="row">${answered?`<button type="button" class="btn primary" data-video-action="${yes?'next':'retry'}">${yes?(i===quiz.length-1?'Xem kết quả':q.tf?'Ý tiếp theo':'Xem tiếp'):'Trả lời lại'}</button>`:''}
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
    if(d.passed<quiz.length||d.at!==null){atGate();return;}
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

      case 'practice': openExam();break;
      case 'read': go('reading');break;
      case 'retry': d.choice=null;present();persist(true);break;
      case 'again':
        if(d.choice!==quiz[d.at].key)d.choice=null;
        d.popup=false;setPosition(quiz[d.at].from);present();play();break;
      case 'next':
        if(d.choice!==quiz[d.at].key)return;
        d.choice=null;d.popup=false;d.at=null;present();persist(true);
        if(d.time>=total-.015)ended();else play();
        break;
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
    captionNow=null;position();persist(true);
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
    persist(true);alive=false;resize.disconnect();controller.abort();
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
      const buffer=await videoBytes(controller.signal,updated&&lessonNo===8);
      if(!alive)return;
      clipUrl=URL.createObjectURL(buffer);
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
  position();present();loadClip();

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

const examSource='<a target="_blank" rel="noopener noreferrer" href="https://thpthoavang.edu.vn/wp-content/uploads/2026/03/De_tham_khao_GK2_Lich-su_10_HV.pdf">Đề tham khảo THPT Hòa Vang · 2025–2026</a>';
function openExam(){
  stage.querySelector('video')?.pause();
  const {mc,tf,essay}=lesson.extras.exam, all=[...mc,...tf.flatMap(g=>g.items)];
  const id='bandwing.history.l10.midterm2.v1.'+account;
  const fresh=runs=>({runs,a:Array(all.length).fill(null),writing:['',''],started:Date.now(),done:false});
  let h=fresh([]), reliable=true, timer;
  try{
    const old=JSON.parse(localStorage.getItem(id));
    if(old?.a?.length===all.length&&Array.isArray(old.writing)&&Array.isArray(old.runs))h=old;
  }catch{reliable=false}
  const store=()=>{try{localStorage.setItem(id,JSON.stringify(h))}catch{reliable=false}};
  const tally=()=>all.reduce((sum,q,i)=>sum+(h.a[i]===q.key),0);
  const missing=()=>h.a.filter(a=>a===null).length+h.writing.filter(t=>!t.trim()).length;
  const points=n=>String(n/4).replace('.',',');
  function item(q,i,label){
    const a=h.a[i], ok=a===q.key, binary=q.choices.length===2;
    const name=k=>binary?q.choices[k]:'ABCD'[k];
    const choices=q.choices.map((text,k)=>
      '<label class="hp-option '+(h.done?(k===q.key?'hp-good':a===k?'hp-bad':''):'')+'"><input type="radio" name="mid'+i+'" data-mid="'+i+'" value="'+k+'" '+(a===k?'checked ':'')+(h.done?'disabled':'')+'>'+
      '<b>'+'ABCD'[k]+'</b><span>'+esc(text)+'</span></label>').join('');
    const reason=h.done?'<div class="hp-reason '+(ok?'hp-correct':'hp-incorrect')+'"><b>'+
      (ok?'Chính xác · '+name(q.key):(a===null?'Bỏ trống':'Em chọn '+name(a))+' · Đáp án '+name(q.key))+
      '</b><p>'+esc(q.why)+'</p><small>SGK · Bài '+esc(q.ref)+'</small></div>':'';
    return '<fieldset><legend><span>'+label+'</span> '+esc(q.ask)+'</legend><div class="hp-options '+(binary?'mid-binary':'')+'">'+choices+'</div>'+reason+'</fieldset>';
  }
  function paint(){
    clearInterval(timer);
    const lead=h.done?
      '<div class="hp-summary"><strong>'+points(tally())+'/7 điểm · '+tally()+'/28 ý đúng</strong><span>Lần '+h.runs.length+' · Lần đầu '+points(h.runs[0].score)+'/7</span></div><p>Đối chiếu phần tự luận với hướng dẫn chấm ở mục III (3 điểm).</p>':
      '<div class="hp-intro"><b>Lịch sử 10 · Bài 8, 10 và 11</b><p>Đề luyện do Bandwing biên soạn theo SGK Kết nối tri thức. Cấu trúc dựa trên '+examSource+'.</p><p>Mỗi câu chọn đáp án và mỗi ý đúng/sai được 0,25 điểm. Phần tự luận có hướng dẫn tự chấm sau khi nộp. Đồng hồ gợi ý 45 phút, hết giờ vẫn có thể làm tiếp.</p></div>';
    const part1='<h3>I. Chọn một đáp án · 3 điểm</h3>'+mc.map((q,i)=>item(q,i,(i+1)+'.')).join('');
    const part2='<h3>II. Đọc tư liệu và đánh giá từng nhận định · 4 điểm</h3>'+tf.map((g,j)=>
      '<div class="mid-source"><b>Tư liệu '+(j+1)+'</b><p>'+esc(g.passage)+'</p><small>Biên soạn theo SGK · Bài '+esc(g.ref)+'</small></div>'+
      g.items.map((q,k)=>item(q,mc.length+4*j+k,'abcd'[k]+')')).join('')).join('');
    const part3='<h3>III. Tự luận · 3 điểm</h3>'+essay.map(([ask,p,ref,guide],i)=>
      '<fieldset><legend><span>Câu '+(i+1)+' ('+p+' điểm).</span> '+esc(ask)+'</legend><textarea aria-label="Tự luận '+(i+1)+'" rows="5" data-writing="'+i+'" '+(h.done?'readonly':'')+'>'+esc(h.writing[i])+'</textarea>'+
      (h.done?'<div class="hp-reason"><b>'+(h.writing[i].trim()?'':'Bỏ trống · ')+'Hướng dẫn chấm</b>'+guide.map(t=>'<p>'+esc(t)+'</p>').join('')+'<small>SGK · Bài '+esc(ref)+'</small></div>':'')+'</fieldset>').join('');
    const foot=h.done?'<button type="button" class="btn flat" data-act="close">Đóng</button><button type="button" class="btn primary" data-new-mid>Làm lại</button>':
      '<span class="hp-meter"></span><button class="btn primary" type="submit">Nộp bài</button>';
    popup('Luyện giữa kỳ II','<form class="hp-quiz midterm" autocomplete="off">'+lead+part1+part2+part3+'<div class="hp-bottom">'+foot+'</div></form>');
    const form=modal.querySelector('.midterm');
    modal.scrollTop=0;
    if(h.done){
      form.querySelector('[data-new-mid]').onclick=()=>{h=fresh(h.runs);store();paint()};
      return;
    }
    const meter=form.querySelector('.hp-meter');
    function update(){
      const left=Math.ceil(2700-(Date.now()-h.started)/1000);
      meter.textContent=(30-missing())+'/30 · '+(left>0?clock(left):'Hết 45 phút')+(reliable?'':' · Chưa lưu được');
    }
    store();update();timer=setInterval(update,1000);
    form.oninput=e=>{
      const t=e.target;
      if(t.hasAttribute('data-mid'))h.a[+t.dataset.mid]=+t.value;
      if(t.hasAttribute('data-writing'))h.writing[+t.dataset.writing]=t.value;
      store();update();
    };
    form.onsubmit=e=>{
      e.preventDefault();
      if(h.done||!confirm(missing()?'Còn '+missing()+' mục bỏ trống. Vẫn muốn nộp bài?':'Nộp bài để xem đáp án và hướng dẫn chấm?'))return;
      h.done=true;h.runs.push({score:tally(),at:Date.now()});store();paint();
    };
  }
  paint();
  modal.addEventListener('close',()=>{
    clearInterval(timer);
    if(location.hash==='#exam')history.replaceState(null,'',location.pathname+location.search);
  },{once:true});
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
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const ic=name=>`<svg class="ico" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]||''}</svg>`;
const esc=x=>String(x??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]));
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function save(){
 try{localStorage.setItem(key,JSON.stringify({...s,...retained,[updated?"examVideo":"video"]:s.video}))}catch{persistent=false}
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
let retained={};
try{const restored=JSON.parse(localStorage.getItem(key)||'{}');retained={video:restored.video,examVideo:restored.examVideo};s={words:restored.words||{},speak:restored.speak||{},hist:restored.hist||null,video:(updated?restored.examVideo:restored.video)||{},r:{...blank(),...restored.r}}}catch{persistent=false}
// The new film has different timings and questions. Keep the old attempt history intact.
if(s.video.revision!==2)s.video={revision:2,previous:s.video,sub:s.video.sub||'both'};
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
 <p>Đề luyện giữa kỳ II tham khảo cấu trúc của ${examSource}.</p>
 <p>Bài luyện video do Bandwing biên soạn theo SGK và tham khảo dạng câu hỏi của các trường. Mỗi bài có 7 câu chọn đáp án và 1 tư liệu kèm 4 nhận định đúng/sai.</p>
 <p><a href="https://filethpt.hcm.edu.vn/data/doc/2023/thptnguyenvanlinh/2023_12/10/su10-mt-dacta-nd-ontap-hk-i-2023-2024_1012202317.pdf#page=3" rel="noopener" target="_blank">Đặc tả THPT Nguyễn Văn Linh</a> · <a href="https://filethpt.hcm.edu.vn/data/doc/2025/thptbinhchieu/2025_6/10/hk2-su-10_10620258.pdf" target="_blank" rel="noopener">Đề THPT Bình Chiểu</a> · <a href="https://thpt-ngogiatu-daklak.edu.vn/wp-content/uploads/2026/04/SU-10-Ma-tran-dac-ta-de-Ktra-cuoi-HK2-2025-2026.pdf" target="_blank" rel="noopener">Ma trận THPT số 1 Ngô Gia Tự</a></p>
 <p class="muted">Video dùng kịch bản dựa trên SGK, giọng đọc tiếng Anh tổng hợp, ảnh thực tế, sơ đồ động và tranh minh họa bằng AI.</p>${listCredits()}`);
}
function historyCatalog(){
 return '/beyond#'+(page==='video'?'watch-and-catch/':page==='reading'?'reading/':'')+'history';
}
function syncNavigation(){
 const hash=page==='reading'||page==='video'?'#'+page:'';
 for(const a of $$('.history-levels a, .lesson-picker a'))a.hash=hash;
 for(const a of $$('.discovery, .staff-nav a[href^="/beyond#"]'))a.href=historyCatalog();
}
function menu(){
 if(page==='video')stage.querySelector('video')?.pause();
 popup('History',`<div class="mini-nav"><a class="btn flat" href="/beyond">← Beyond IELTS</a><a class="btn flat" href="${historyCatalog()}">History · Chọn bài</a>${button('home',ic('Landmark')+'Lịch sử 10 · Bài '+lessonNo)+button('reading',ic('BookOpen')+'Reading')+button('video',ic('Clapperboard')+'Watch and Catch')+button('words',ic('Layers3')+'Thẻ từ vựng')+button('hist',ic('ListChecks')+'Kiểm tra Sử')+button('exam',ic('ListChecks')+'Luyện giữa kỳ II')+button('source',ic('BookMarked')+'Nguồn bài học')}</div>`,true)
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
 ${route('video',meta.art[1],'Play','Watch and Catch','Quan sát ảnh thực tế và sơ đồ động, nghe thuyết minh tiếng Anh với phụ đề Anh – Việt. Video tự dừng ở 8 điểm để kiểm tra kiến thức.',clock(cues.at(-1).end)+' · 7 câu + 4 ý',v.done?ic('CircleCheck')+' Đúng lần đầu '+v.score+'/'+lesson.quiz.length:v.frontier||v.popup?(v.passed||0)+'/'+lesson.quiz.length+' đã qua':meta.subtitle,v.done?'Xem lại':v.frontier||v.popup?'Xem tiếp':'Xem video')}</div>
 <button type="button" class="mid-route" data-act="exam">${ic('ListChecks')}<span><strong>Đề luyện giữa kỳ II · 45 phút</strong>Bài 8, 10 và 11 · Trắc nghiệm, đúng/sai và tự luận</span></button>
 ${!updated||retained.video?.done||retained.video?.time||retained.video?.frontier||retained.video?.popup?'<a class="mid-archive" href="?bai='+lessonNo+(lesson.enhanced?'':'&ban=cu')+(updated?'&video=original':'')+'#video">'+(updated?'Xem tiến độ video bản trước':'Sang video bản mới')+'</a>':''}
 <div class="row between note"><span>Kết nối tri thức với cuộc sống · Trang ${meta.pages}</span><button class="noteLink" data-act="source">${ic('BookMarked')} Đối chiếu SGK</button></div>`
}
function syncScroll(){if(page!=='reading')return;['#passage','#questions'].forEach((q,i)=>{const e=$(q);if(e?.clientHeight)r.scroll[i]=e.scrollTop})}
function clockTick(){
 const n=Date.now();if(document.hidden||modal.open||r.graded||page!=='reading'){lastTick=n;return}
 const delta=Math.floor((n-lastTick)/1000);if(delta>0){r.seconds+=delta;lastTick+=delta*1000;if($('#rtimer'))$('#rtimer').textContent=clock(r.seconds);if(r.seconds%3===0)save()}
}
function go(to,link=true){
 if(to==='exam'){if(modal.open&&modal.querySelector('.midterm'))return;go('home',false);openExam();return}
 if(!['reading','video','home'].includes(to))to='home';
 if(modal.open)modal.close();clearInterval(tickId);leaveClips();syncScroll();save();cited='';pen='';
 page=to;
 syncNavigation();
 if(link&&(location.hash.slice(1)||'home')!==to){try{history.pushState(null,'','#'+to)}catch{}}
 document.body.dataset.view=page;
 $('#main').className=to==='reading'?'workbench':'wrap';
 $('#intro').innerHTML='';stage.innerHTML='';
 if(to==='home')home();
 if(to==='video'){
  $('#intro').innerHTML=`<div><div class="kicker">${ic('Clapperboard')} Lịch sử 10 <span>/</span> Bài ${lessonNo}</div><h1 lang="en">Watch and Catch</h1><div class="chapters" lang="en">${esc(meta.heading)}</div></div>${button('home',ic('Landmark')+'Bài '+lessonNo,'returnHome')}`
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
 return `${r.graded?`<div class="gradecard"><b>Đúng ${score()}/${Q.length}</b><span>Sai ${complete()-score()} · Bỏ trống ${Q.length-complete()}</span><p>Chạm vào dẫn chứng để xem câu tương ứng trong bài đọc.</p><div class="reviewMore">${button('hist',ic('ListChecks')+'Kiểm tra Sử','btn flat')}${button('video',ic('Play')+'Watch and Catch','btn primary')}</div>${r.runs.length>1?`<small>Lần đầu ${r.runs[0].score}/9 · Lần gần nhất ${score()}/9</small>`:''}</div>`:''}
 <div class="instructions" lang="en"><b>Questions 1–5</b>Do the following statements agree with the information given in the passage?
 <dl><dt>TRUE</dt><dd>if the statement agrees with the information</dd><dt>FALSE</dt><dd>if the statement contradicts the information</dd><dt>NOT GIVEN</dt><dd>if there is no information on this</dd></dl></div>
 ${[0,1,2,3,4].map(qHtml).join('')}
 <div class="instructions" lang="en"><b>Questions 6–9</b>Complete the sentences below. Choose <strong>NO MORE THAN TWO WORDS</strong> from the passage for each answer.</div>
 ${[5,6,7,8].map(qHtml).join('')}
 <div class="row between endQ">${button('home','Về Bài '+lessonNo,'subtle')}${r.graded?button('video','Watch and Catch','btn primary'):button('submit','Nộp bài','btn primary')}</div>`
}
function renderReading(){
 stage.innerHTML=`<section class="readTop">
 <div class="meta row"><a class="tohome" style="text-decoration:none" href="${historyCatalog()}">${ic('ChevronLeft')} History</a><span>Reading <i>/</i> Sử 10 · Bài ${lessonNo}</span></div>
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
 words:()=>openWords(),hist:()=>openHistoryQuiz(),exam:openExam,home:()=>go('home'),reading:()=>go('reading'),video:()=>go('video'),menu,source,close:()=>modal.close(),pane:i=>setPane(+i),jump:i=>jump(+i),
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
const route=()=>['reading','video','exam'].includes(location.hash.slice(1))?location.hash.slice(1):'home';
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
syncNavigation();

}
