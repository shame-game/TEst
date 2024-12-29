import ListItemIcon from "@mui/material/ListItemIcon";
import Box from "@mui/material/Box";
import ListItem from "@mui/material/ListItem";
import {
  SchoolRounded as SchoolIcon,
  EventNoteRounded as CalendarIcon,
  Assignment as TaskIcon,
  AssignmentIndRounded as PersonnelIcon,
  Work as ProjectIcon,
  AnalyticsRounded as GuideIcon,
  Source as ContentIcon,
  Extension as ToolIcon,
  SettingsApplications as SettingIcon,
} from "@mui/icons-material";

const icons = {
  "/calendar": <CalendarIcon />,
  "/project": <ProjectIcon />,
  "/app-ui": <ToolIcon />,
  "/student": <SchoolIcon />,
  "/": <TaskIcon />,
  "/personnel": <PersonnelIcon />,
  "/contents": <ContentIcon />,
  "/setting": <SettingIcon />,
  "/progress": <GuideIcon />,
};

export default function Nav({ expanded, text, action }) {
  const icon = icons[action[1]];

  const isActive = action[0].startsWith(action[1]) && action[1] !== "/";

  return (
    <ListItem
      sx={{
        width: expanded ? "202px" : "66px",
        margin: "4px",
        borderRadius: "5px",
        backgroundColor: isActive ? "white" : "transparent",
        color: isActive ? "var(--main)" : "white",
        "&:hover": {
          backgroundColor: "white",
          color: "var(--main)",
        },
      }}
    >
      <ListItemIcon
        sx={{
          width: "35px",
          minWidth: "35px",
          display: "flex",
          justifyContent: "center",
          color: "inherit",
        }}
      >
        {icon}
      </ListItemIcon>
      {expanded && <Box sx={{ ml: "5px", fontSize: "16px" }}>{text}</Box>}
    </ListItem>
  );
}
