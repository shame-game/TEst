"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Grid from "@mui/material/Unstable_Grid2";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Avatar from "@mui/material/Avatar";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import AddIcon from "@mui/icons-material/Add";
import Popup_Form from "@/utils/Extensions_UI/Popup_Form";

export default function Main({ dbprompt = [] }) {
  const [tagList, setTagList] = useState(dbprompt);
  const [prompts, setPrompts] = useState([]);
  const [selectedPrompt, setSelectedPrompt] = useState(null);

  const [promptName, setPromptName] = useState("");
  const [promptDescription, setPromptDescription] = useState("");
  const [selectedTag, setSelectedTag] = useState("");

  const mappedDbPrompt = useMemo(() => {
    return tagList.map((item) => ({
      label: item.name,
      value: item._id,
    }));
  }, [tagList]);

  const fields = useMemo(() => {
    return [
      { type: "input", name: "name", label: "Tên prompt" },
      {
        type: "select",
        name: "tag",
        label: "Tag",
        options: mappedDbPrompt,
        required: true,
      },
      { type: "textarea", name: "prompt", label: "prompt" },
    ];
  }, [mappedDbPrompt]);

  useEffect(() => {
    const fetchPrompts = async () => {
      try {
        const response = await fetch("/api/prompt_get", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });

        if (!response.ok) throw new Error("Failed to fetch prompts");

        const result = await response.json();
        if (result.air === 2) {
          setPrompts(
            result.data.sort(
              (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
            )
          );
        } else {
          throw new Error(result.mes || "Failed to fetch prompts");
        }
      } catch (error) {
        console.error("Error fetching prompts:", error);
      }
    };

    fetchPrompts();
  }, []);

  useEffect(() => {
    if (selectedPrompt) {
      setPromptName(selectedPrompt.name);
      setPromptDescription(selectedPrompt.prompt);
      setSelectedTag(selectedPrompt.tag);
    } else {
      setPromptName("");
      setPromptDescription("");
      setSelectedTag("");
    }
  }, [selectedPrompt]);

  const handleSave = useCallback(
    async (formData) => {
      try {
        const response = await fetch("/api/prompt_create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.name,
            tag: formData.tag,
            prompt: formData.prompt,
          }),
        });

        if (!response.ok) throw new Error("Failed to create prompt");

        const newPrompt = await response.json();
        setPrompts((prev) => [newPrompt, ...prev]);

        if (!tagList.find((tag) => tag._id === formData.tag)) {
          setTagList((prev) => [
            ...prev,
            { name: formData.tag, _id: formData.tag },
          ]);
        }
      } catch (error) {
        console.error("Error creating prompt:", error);
      }
    },
    [tagList]
  );

  const handleUpdate = useCallback(async () => {
    if (!selectedPrompt) return;

    try {
      const response = await fetch("/api/prompt_update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedPrompt._id,
          name: promptName,
          prompt: promptDescription,
          tag: selectedTag,
        }),
      });

      if (!response.ok) throw new Error("Failed to update prompt");

      const result = await response.json();
      if (result.air === 2) {
        setPrompts((prev) =>
          prev.map((p) => (p._id === selectedPrompt._id ? result.data : p))
        );
        setSelectedPrompt(null);
      } else {
        throw new Error(result.mes || "Failed to update prompt");
      }
    } catch (error) {
      console.error("Failed to update prompt:", error);
    }
  }, [selectedPrompt, promptName, promptDescription, selectedTag]);

  const handleDelete = useCallback(async () => {
    if (!selectedPrompt) return;

    try {
      const response = await fetch("/api/prompt_delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selectedPrompt._id }),
      });

      if (!response.ok) throw new Error("Failed to delete prompt");

      const result = await response.json();
      if (result.air === 2) {
        setPrompts((prev) =>
          prev.filter((p) => p._id !== selectedPrompt._id)
        );
        setSelectedPrompt(null);
      } else {
        throw new Error(result.mes || "Failed to delete prompt");
      }
    } catch (error) {
      console.error("Failed to delete prompt:", error);
    }
  }, [selectedPrompt]);

  const PromptItem = ({ prompt }) => {
    const tagLabel =
      mappedDbPrompt.find((opt) => opt.value === prompt.tag)?.label ||
      prompt.tag ||
      "N/A";

    return (
      <Box
        onClick={() => setSelectedPrompt(prompt)}
        sx={{
          display: "flex",
          alignItems: "center",
          p: 2,
          borderBottom: "1px solid #eee",
          cursor: "pointer",
          "&:hover": { backgroundColor: "#f9f9f9" },
        }}
      >
        <Avatar sx={{ mr: 2 }}>{prompt.name?.[0] || "P"}</Avatar>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
            {prompt.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Tag: {tagLabel}
          </Typography>
        </Box>
      </Box>
    );
  };

  const SearchBar = () => (
    <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
      <input
        type="text"
        placeholder="Tìm kiếm prompt..."
        style={{
          width: "100%",
          padding: "8px",
          border: "1px solid #ddd",
          borderRadius: "4px",
        }}
      />
      <Box sx={{ ml: 2 }}>
        <Popup_Form
          button={
            <Button
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                color: "white",
                backgroundColor: "primary.main",
                "&:hover": { backgroundColor: "primary.dark" },
              }}
            >
              <AddIcon />
            </Button>
          }
          title="Thêm Prompt Mới"
          fields={fields}
          onSave={handleSave}
        />
      </Box>
    </Box>
  );

  return (
    <Card sx={{ height: "100%", boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px" }}>
      <Box sx={{ display: "flex", flexDirection: "row", gap: 2, p: 2 }}>
        <Card sx={{ flex: 2 }}>
          <Box sx={{ p: 2 }}>
            <Grid container spacing={2}>
              <Grid xs={12}>
                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  <h2>QUẢN LÝ PROMPT</h2>
                </Box>
                <SearchBar />
                <Box sx={{ mt: 2 }}>
                  {prompts.map((prompt) => (
                    <PromptItem key={prompt._id} prompt={prompt} />
                  ))}
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Card>

        <Card sx={{ flex: 1, height: "750px" }}>
          <Box sx={{ p: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <h2>THÔNG TIN CHI TIẾT</h2>
            </Box>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <input
                type="text"
                placeholder="Tên prompt"
                value={promptName}
                onChange={(e) => setPromptName(e.target.value)}
                style={{
                  width: "95%",
                  padding: "12px",
                  border: "1px solid #ddd",
                  borderRadius: "4px",
                  marginBottom: "10px",
                  fontSize: "16px",
                  backgroundColor: "#f0f0f0",
                }}
              />
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                style={{
                  width: "95%",
                  padding: "12px",
                  border: "1px solid #ddd",
                  borderRadius: "4px",
                  marginBottom: "10px",
                  fontSize: "16px",
                  backgroundColor: "#f0f0f0",
                }}
              >
                <option value="">Chọn tag</option>
                {mappedDbPrompt.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <textarea
                placeholder="prompt"
                value={promptDescription}
                onChange={(e) => setPromptDescription(e.target.value)}
                style={{
                  width: "95%",
                  padding: "12px",
                  border: "1px solid #ddd",
                  borderRadius: "4px",
                  marginBottom: "10px",
                  minHeight: "220px",
                  resize: "vertical",
                  fontSize: "16px",
                  backgroundColor: "#f0f0f0",
                }}
              />
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  gap: 2,
                  justifyContent: "center",
                }}
              >
                <Button
                  variant="contained"
                  onClick={handleUpdate}
                  disabled={!selectedPrompt}
                  sx={{
                    width: "max-content",
                    backgroundColor: "#1976d2",
                    color: "white",
                    padding: "12px",
                    "&:hover": { backgroundColor: "#1565c0" },
                  }}
                >
                  Cập nhật
                </Button>
                <Button
                  variant="contained"
                  onClick={handleDelete}
                  disabled={!selectedPrompt}
                  sx={{
                    width: "max-content",
                    backgroundColor: "red",
                    color: "white",
                    padding: "12px",
                    "&:hover": { backgroundColor: "darkred" },
                  }}
                >
                  Xóa
                </Button>
              </Box>
            </Box>
          </Box>
        </Card>
      </Box>
    </Card>
  );
}
