import {
  Box,
  Typography,
  Divider,
  TextareaAutosize,
  Button,
} from "@mui/material";
import FolderNode from "./FolderNode";
import { useNavigate, useParams } from "react-router-dom";
import KeyboardBackspaceIcon from "@mui/icons-material/KeyboardBackspace";

import DescriptionIcon from "@mui/icons-material/Description";

import CreateNewFolderIcon from "@mui/icons-material/CreateNewFolder";

import AddIcon from "@mui/icons-material/Add";
import TimelineIcon from "@mui/icons-material/Timeline";
import DeleteIcon from "@mui/icons-material/Delete";
import { ManageContext } from "../../pages/Manage";
import {
  create_note,
  create_folder_api,
  delete_note_api,
} from "../../api/manage_api";
import ConfirmDialog from "../common/ConfirmDialog";
import { useState, useContext } from "react";
import CreateFolderDialog from "./CreateFolderDialog";
import { useSnackbar } from "../../context/SnackbarContext";

import { ViewOnlyContext } from "../../pages/Manage";

export default function ProjectBar({ name, treeData, graph, setGraph }) {
  const { view_only } = useContext(ViewOnlyContext);
  const { refresh } = useContext(ManageContext);
  const { showSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const { project_id } = useParams();
  const [openCreateFolder, setOpenCreateFolder] = useState(false);

  const [deleteState, setDeleteState] = useState({
    open: false,
    noteID: null,
  });

  async function handle_create_note(project_id, folder_id = null) {
    try {
      await create_note(project_id, folder_id);
      refresh();
    } catch (error) {
      showSnackbar({
        title: "Permission Denied",
        description:
          "Can't edit following project. Duplicate it to make changes.",
        success: false,
      });
      console.log(error);
    }
  }

  async function handle_delete_note(note_id) {
    try {
      await delete_note_api(note_id);

      refresh();
    } catch (error) {
      if (error.status === 403) {
        showSnackbar({
          title: "Permission Denied",
          description:
            "Can't edit following project. Duplicate it to make changes.",
          success: false,
        });

        return;
      }
      showSnackbar({
        title: "Network Error",
        description: "Server is booting up please wait.",
        success: false,
      });
    }
  }

  return (
    <Box
      sx={{
        width: 270,
        backgroundColor: "#101110",
        color: "white",
        display: "flex",
        flexDirection: "column",
        px: 1.5,
        py: 2,
        borderRight: "1px solid #1c1c1c",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 1,
          mb: 2,
        }}
      >
        <KeyboardBackspaceIcon
          onClick={() => navigate("/")}
          sx={{
            color: "#888",
            fontSize: 24,
            transition: "all 0.2s ease",
            "&:hover": {
              cursor: "pointer",
              color: "#2EC0F9",
              transform: "translateX(-3px)",
            },
          }}
        />

        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            letterSpacing: "0.3px",
          }}
        >
          {name}
        </Typography>
      </Box>

      <Divider sx={{ backgroundColor: "#222", mb: 2 }} />

      {/* Prominent Graph View button */}
      <Button
        fullWidth
        startIcon={<TimelineIcon />}
        onClick={() => setGraph(!graph)}
        sx={{
          mb: 2,
          py: 1,
          px: 1.5,
          justifyContent: "flex-start",
          textTransform: "none",
          fontWeight: 600,
          fontSize: 14,
          borderRadius: 2,
          color: graph ? "#101110" : "#2EC0F9",
          backgroundColor: graph ? "#2EC0F9" : "rgba(46, 192, 249, 0.1)",
          border: "1px solid",
          borderColor: graph ? "#2EC0F9" : "rgba(46, 192, 249, 0.35)",
          transition: "all 0.2s ease",
          "&:hover": {
            backgroundColor: graph ? "#25aee3" : "rgba(46, 192, 249, 0.2)",
            borderColor: "#2EC0F9",
            transform: "translateY(-1px)",
          },
        }}
      >
        {graph ? "Graph View (Active)" : "Knowledge Graph"}
      </Button>

      {/* Section label */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 0.5,
          px: 0.5,

          "& .icon-btn": {
            fontSize: 32,
            cursor: "pointer",
            transition: "transform 0.2s ease, background-color 0.2s ease",
            borderRadius: "50%",
            padding: "6px",

            "&:hover": {
              transform: "scale(1.15) translateY(-2px)",
              backgroundColor: "rgba(255,255,255,0.08)",
            },

            "&:active": {
              transform: "scale(0.95)",
            },
          },
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: "#666",
            fontWeight: 600,
            letterSpacing: "0.8px",
            textTransform: "uppercase",
          }}
        >
          Notes
        </Typography>

        <Box sx={{ display: "flex", gap: 1 }}>
          <AddIcon
            className="icon-btn"
            onClick={() => handle_create_note(project_id, null)}
          />

          <CreateNewFolderIcon
            className="icon-btn"
            onClick={() => setOpenCreateFolder(true)}
          />
        </Box>
      </Box>

      {/* Folder tree */}
      <Box sx={{ flex: 1 }}>
        {treeData.items.map(function (item) {
          if (item.children !== undefined) {
            return (
              <FolderNode
                key={"folder-" + item.id}
                folder={item}
                createNote={handle_create_note}
                setDeleteState={setDeleteState}
                setGraph={setGraph}
              />
            );
          }

          return (
            <Box
              onClick={() => {
                if (!view_only) {
                  navigate(`/manage/${project_id}/note/${item.id}`);
                } else {
                  navigate(`/view/${project_id}/note/${item.id}`);
                }
                setGraph(false);
              }}
              key={"note-" + item.id}
              sx={{
                display: "flex",
                justifyContent: "space-between",

                gap: 1,
                pl: 0.5,
                py: 1,
                borderRadius: 1,

                transition: "all 0.2s ease",

                "&:hover": {
                  cursor: "pointer",
                  backgroundColor: "#1a1a1a",
                  color: "white",
                  transform: "translateX(2px) ",
                },
              }}
            >
              {/* <DescriptionIcon
                sx={{
                  fontSize: 16,
                  color: "#F8F8F8",
                }}
              /> */}

              <Typography
                variant="body2"
                sx={{
                  color: "#aaa",
                  fontSize: 16,
                  letterSpacing: "0.2px",
                }}
              >
                {item.name}
              </Typography>
              {!view_only && (
                <DeleteIcon
                  onClick={(e) => {
                    e.stopPropagation();

                    setDeleteState({
                      open: true,
                      noteID: item.id,
                    });
                  }}
                  sx={{
                    fontSize: 18,
                    color: "#888",
                    transition: "0.2s",

                    "&:hover": {
                      color: "white",
                      transform: "scale(1.1)",
                    },
                  }}
                ></DeleteIcon>
              )}
            </Box>
          );
        })}
      </Box>

      {/* Footer */}
      <Box
        sx={{
          fontSize: 11,
          color: "#666",
          px: 1,
          mt: "auto",
        }}
      >
        Knowledge Vault
      </Box>
      <CreateFolderDialog
        open={openCreateFolder}
        setOpen={setOpenCreateFolder}
        refresh={refresh}
        parent_id={null}
      ></CreateFolderDialog>

      <ConfirmDialog
        open={deleteState.open}
        onClose={() => {
          setDeleteState({
            open: false,
            noteID: null,
          });
        }}
        title="Delete Note?"
        description="Note and it's contents will be permanently deleted"
        onConfirm={() => handle_delete_note(deleteState.noteID)}
      ></ConfirmDialog>
    </Box>
  );
}
