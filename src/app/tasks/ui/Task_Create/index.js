'use client'

import React, { useState, useEffect } from 'react';
import Grid from '@mui/material/Grid';
import { Button, Dialog, TextField, Box, Menu, MenuItem } from '@mui/material';
import { getTodayDate } from '@/app/function';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import AddIcon from '@mui/icons-material/Add';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import InfoIcon from '@mui/icons-material/Info';
import { getFtoF } from '@/app/function';

export default function TaskCreate({ dataProject, users, dataType, token, user, projects }) {
  const [isLoading, setIsLoading] = useState(false);
  const [mesE, setMesE] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [prompt, setPrompt] = useState([]);
  const [promptText, setPromptText] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [selectedAI, setSelectedAI] = useState('Gemini');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [subTasks, setSubTasks] = useState([]);

  useEffect(() => {
    const fetchPrompt = async () => {
      try {
        const response = await fetch('api/prompt_get', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({})
        });
        const data = await response.json();
        setPrompt(data.data);
      } catch (error) {
        console.error('Error fetching:', error);
      }
    };
    fetchPrompt();
  }, []);

  const project = dataProject.map((item) => ({
    label: item.name,
    value: item.id,
  }));
  const type = dataType.map((item) => ({
    label: item.name,
    value: item._id,
  }));
  const person = users.map((item) => ({
    label: item.Name,
    value: item._id,
  }));

  // Lấy ngày hôm nay
  const today = getTodayDate();
  const [open, setOpen] = useState(false);  // Dialog Tạo công việc
  const [openx, setOpenx] = useState(false); // Dialog Thông báo

  // Form data
  const [formData, setFormData] = useState({
    doer: user,
    project: '',
    taskCategory: '',
    name: '',
    startDate: today,
    endDate: today,
    detail: '',
    notes: '',
    checker: ''
  });

  // ==============================
  //  1. Mở/đóng Dialog đầu
  // ==============================
  const handleClickOpen = () => {
    setFormData((prev) => ({
      ...prev,
      startDate: today,
      endDate: today,
    }));
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    // Reset form
    setFormData({
      doer: user,
      project: '',
      taskCategory: '',
      name: '',
      startDate: today,
      endDate: today,
      detail: '',
      notes: '',
      checker: ''
    });
    setErrors({});
    setAiError('');
  };

  // ==============================
  //  2. Đóng Dialog Thông báo (thứ 2)
  // ==============================
  const handleClosex = () => {
    setOpenx(false);
  };

  // ==============================
  //  3. Hàm handleChange
  // ==============================
  const handleChange = (name) => (event) => {
    const newValue = event.target.value;
    setFormData((prev) => ({
      ...prev,
      [name]: newValue,
    }));

    // Update project description when project changes
    if (name === 'project') {
      const selectedProject = projects.find((p) => p._id === newValue);
      setProjectDescription(selectedProject ? selectedProject.description : '');
    }

    // Xóa lỗi của trường vừa thay đổi
    setErrors((prevErrors) => ({
      ...prevErrors,
      [name]: null,
    }));
  };

  // ==============================
  //  4. Validate form
  // ==============================
  const validateForm = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = 'Tên công việc là bắt buộc';
    if (!formData.startDate) newErrors.startDate = 'Thời gian bắt đầu là bắt buộc';
    if (!formData.endDate) newErrors.endDate = 'Thời gian kết thúc là bắt buộc';
    if (!formData.project) newErrors.project = 'Dự án là bắt buộc';
    if (!formData.taskCategory) newErrors.taskCategory = 'Loại công việc là bắt buộc';

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      setMesE('Bạn chưa điền đủ các thông tin cần thiết để thêm công việc!');
      return false;
    }
    return true;
  };

  // ==============================
  //  5. Lưu (Save)
  // ==============================
  const handleSave = async () => {
    if (!validateForm()) {
      setOpenx(true);
      return;
    }

    // Extract subTasks from detail
    const detailText = formData.detail;
    const regex = /\+(.*?)\+/g;
    let match;
    const extractedSubTasks = [];
    while ((match = regex.exec(detailText)) !== null) {
      extractedSubTasks.push(match[1].trim());
    }
    setSubTasks(extractedSubTasks);

    // Open confirmation dialog
    setConfirmOpen(true);
  };

  const handleConfirmSave = async () => {
    setConfirmOpen(false);
    setIsLoading(true);

    let h;
    for (let i in projects) {
      if (projects[i]._id == formData.project) {
        h = projects[i].leader[0];
        break;
      }
    }
    formData.checker = h;

    try {
      const response = await fetch(`https://todo.tr1nh.net/api/task`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        const datas = await response.json(); 
        const detailText = formData.detail;
        const subTasks = [];

        const regex = /\+(.*?)\+/g;
        let match;
        while ((match = regex.exec(detailText)) !== null) {
          subTasks.push(match[1].trim());
        }

        for (const subTaskName of subTasks) {
          try {
            const taskCategoryName = dataType.find(item => item._id === formData.taskCategory)?.name || '';
            const subTaskData = {
              ...formData,
              taskCategory: {
                name: taskCategoryName,
                _id: formData.taskCategory,
              },
              name: subTaskName,
              detail: subTaskName,
              doer: { 
                id: formData.doer, 
                name: getFtoF(formData.doer, users, '_id')[0].Name 
              }
            };
            const response = await fetch(`/api/Task_create_clone`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                taskId: datas.data._id,
                subTask: subTaskData,
                source: 1,
              }),
            });
            if (!response.ok) {
              const errorData = await response.json();
              alert(`Đã xảy ra lỗi: ${errorData.mes || errorData.message || 'Không xác định'}`);
            }
          } catch (error) {
            alert(`Đã xảy ra lỗi: ${error.message}`);
          }
        }
        window.location.reload();
        setIsLoading(false);
        handleClose();
      } else {
        setMesE('Tạo công việc không thành công!');
        setOpenx(true);
      }
    } catch (error) {
      setMesE('Đã có lỗi xảy ra khi tạo công việc!');
      setOpenx(true);
    } finally {
      setIsLoading(false);
    }
  };


  // ==============================
  //  6. Gọi OpenAI (nếu cần)
  // ==============================
  const handleAIChange = (event) => {
    setSelectedAI(event.target.value);
  };

  const fetchAISuggestions = async () => {
    setLoading(true);
    try {
      let aiContent = promptText || 'Hãy đề xuất các bước cụ thể để thực hiện công việc khoảng 300 kí tự:';
      if (formData.name) aiContent += ` {name}`;
      const taskCategoryName = dataType.find(item => item._id === formData.taskCategory)?.name || '';   //Task Category Name
      if (taskCategoryName) aiContent += ` {taskCategory}`;
      const doerName = users.find(item => item._id === formData.doer)?.Name || '';   //Doer Name
      if (doerName) aiContent += ` {doer}`;
      const projectName = projects.find(item => item._id === formData.project)?.name || '';   //Project Name
      if (projectName) aiContent += ` {project}`;
      if (formData.startDate) aiContent += ` {startDate}`;
      if (formData.endDate) aiContent += ` {endDate}`;
      if (formData.notes) aiContent += ` {notes}`;
      if (projectDescription) aiContent += ` {projectDescription}`;

      let contentWithValues = aiContent
        .replace('{name}', formData.name || '')
        .replace('{taskCategory}', taskCategoryName || '')
        .replace('{doer}', doerName || '')
        .replace('{startDate}', formData.startDate || '')
        .replace('{endDate}', formData.endDate || '')
        .replace('{project}', projectName || '')
        .replace('{notes}', formData.notes || '')
        .replace('{projectDescription}', projectDescription || '')
      contentWithValues = contentWithValues.replace(/ {name}| {taskCategory}| {doer}| {project}| {startDate}| {endDate}| {notes}| {projectDescription}/g, '');
      // console.log(contentWithValues);

      let response;
      if (selectedAI === 'ChatGPT') {
        response = await fetch('/api/openAi', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messages: [
              {
                role: 'user',
                content: contentWithValues,
              },
            ],
          }),
        });
      } else if (selectedAI === 'Gemini') {
        response = await fetch('/api/gemini', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ body: contentWithValues }),
        });
      }

      if (!response.ok) {
        throw new Error('Không có gợi ý từ AI');
      } else {
        const datas = await response.json();
        let suggestion = '';

        if (selectedAI === 'ChatGPT') {
          suggestion = datas.choices[0]?.message?.content || 'Không có gợi ý từ AI';
        } else if (selectedAI === 'Gemini') {
          suggestion = datas.output || 'Không có gợi ý từ AI';
        }

        setFormData((prev) => ({
          ...prev,
          detail: prev.detail + suggestion,
        }));
      }
    } catch (error) {
      setAiError('Không thể lấy gợi ý từ AI. Vui lòng thử lại sau.');
      setTimeout(() => {
        setAiError('');
      }, 2000);
    } finally {
      setLoading(false);
    }
  };

  const handleDropdownClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleDropdownClose = () => {
    setAnchorEl(null);
  };

  const handleMenuItemClick = (selectedPrompt) => {
    setPromptText((prev) => prev + selectedPrompt.prompt);
    handleDropdownClose();
  };

  return (
    <>
      <div onClick={handleClickOpen} style={{
        padding: '8px', aspectRatio: 1, height: '100%', border: 'thin solid var(--background_1)'
        , cursor: 'pointer', borderRadius: 6
      }}>
        <AddIcon />
      </div>
      <Dialog open={open} onClose={handleClose} maxWidth="xl" fullWidth>
        <div
          className="text_2"
          style={{
            borderBottom: '2px solid var(--background_1)',
            padding: 16,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <p className='text_2'>Tạo công việc</p>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px' }}>
            <FormControl variant="filled" fullWidth margin="normal" size="small" sx={{ width: 'auto', m: 0 }}>
              <InputLabel id="ai-select-label">Chọn AI</InputLabel>
              <Select
                labelId="ai-select-label"
                value={selectedAI}
                onChange={handleAIChange}
                size="small"
                sx={{ width: '150px' }}
              >
                <MenuItem value="ChatGPT">ChatGPT</MenuItem>
                <MenuItem value="Gemini">Gemini</MenuItem>
              </Select>
            </FormControl>

            <Button sx={{ ml: 1 }} size="small" variant="outlined" color="primary" onClick={handleDropdownClick}>
              Gợi ý prompt AI cho loại công việc
            </Button>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleDropdownClose}>
              {prompt.map((item, index) => (
                <MenuItem key={index} onClick={() => handleMenuItemClick(item)}>
                  {item.name}
                </MenuItem>
              ))}
            </Menu>
            <Button onClick={fetchAISuggestions} variant="outlined" color="primary" disabled={loading || !formData.name}>
              {loading ? <CircularProgress size={24} /> : 'Gợi ý từ AI'}
            </Button>
          </div>
        </div>

        <Box
          sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: '8px 16px', pt: '16px' }}
        >
          <Grid container spacing={2}>
            <Grid item xs={12} sm={3.5}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  {/* Tên công việc */}
                  <TextField size="small" label="Tên công việc *" name="name" value={formData.name} variant="filled" onChange={handleChange('name')} error={!!errors.name} helperText={errors.name} required fullWidth />
                </Grid>
                <Grid item xs={6}>
                  {/* Người thực hiện */}
                  <FormControl size="small" variant="filled" fullWidth margin="normal" sx={{ m: 0 }}>
                    <InputLabel id="doer-label">Người thực hiện</InputLabel>
                    <Select labelId="doer-label" label="Người thực hiện" value={formData.doer} onChange={handleChange('doer')} sx={{ m: 0 }}>
                      {person.map((t) => (
                        <MenuItem key={t.value} value={t.value}>
                          {t.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
              {/* Loại công việc */}
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <FormControl size="small" variant="filled" fullWidth margin="normal" sx={{ my: 1 }} error={!!errors.taskCategory}>
                    <InputLabel id="taskType-label">Loại công việc *</InputLabel>
                    <Select labelId="taskType-label" label="Loại công việc" value={formData.taskCategory} onChange={handleChange('taskCategory')}>
                      {type.map((t, index) => (
                        <MenuItem key={index} value={t.value}>
                          {t.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <FormControl size="small" variant="filled" fullWidth margin="normal" sx={{ my: 1 }} error={!!errors.project}>
                    <InputLabel id="project-label">Dự án *</InputLabel>
                    <Select labelId="project-label" label="Dự án" value={formData.project} onChange={handleChange('project')}>
                      {project.map((p) => (
                        <MenuItem key={p.value} value={p.value}>
                          {p.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    variant="filled"
                    size="small"
                    sx={{ my: 1 }}
                    label="Thời gian bắt đầu *"
                    name="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={handleChange('startDate')}
                    error={!!errors.startDate}
                    helperText={errors.startDate}
                    required
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Thời gian kết thúc *"
                    name="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={handleChange('endDate')}
                    error={!!errors.endDate}
                    helperText={errors.endDate}
                    required
                    fullWidth
                    InputLabelProps={{ shrink: true }}
                    variant="filled"
                    size="small"
                    sx={{ my: 1 }}
                  />
                </Grid>
              </Grid>
              {/* Mô tả dự án */}
              <TextField
                label="Mô tả dự án"
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                multiline
                rows={1.7}
                fullWidth
                variant="filled"
                size="small"
                sx={{ my: 1 }}
              />
              <TextField label="Ghi chú" name="notes" value={formData.notes} onChange={handleChange('notes')} multiline rows={6.6} fullWidth variant="filled" size="small" sx={{ my: 1 }} />
            </Grid>

            <Grid item xs={12} sm={8.5}>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <div style={{ position: 'relative' }}>
                    <TextField
                      label="Prompt"
                      name="Prompt"
                      variant="filled"
                      onChange={(e) => setPromptText(e.target.value)}
                      value={promptText}
                      required
                      multiline
                      rows={17.8}
                      fullWidth
                    />
                    <Tooltip
                      title={
                        <div style={{ fontSize: '1.5em' }}>
                          <p>Sử dụng các từ khóa sau để lấy dữ liệu từ form</p>
                          <p>{"{name}"} : Tên công việc</p>
                          <p>{"{taskCategory}"} : Loại công việc</p>
                          <p>{"{doer}"} : Người thực hiện</p>
                          <p>{"{project}"} : Dự án</p>
                          <p>{"{projectDescription}"} : Mô tả dự án</p>
                          <p>{"{startDate}"} : Thời gian bắt đầu</p>
                          <p>{"{endDate}"} : Thời gian kết thúc</p>
                          <p>{"{notes}"} : Ghi chú</p>
                        </div>
                      }
                      arrow
                      placement="right"
                    >
                      <IconButton
                        style={{
                          position: 'absolute',
                          top: 0,
                          right: 0,
                          padding: 4,
                        }}
                        color="default"
                      >
                        <InfoIcon />
                      </IconButton>
                    </Tooltip>
                  </div>
                  {aiError && (
                    <p style={{ color: 'red', marginTop: '8px' }}>{aiError}</p>
                  )}
                </Grid>

                <Grid item xs={6}>
                  <div style={{ position: 'relative' }}>
                  <TextField label="Chi tiết công việc *" name="details" value={formData.detail} variant="filled" onChange={handleChange('detail')} required multiline rows={17.8} fullWidth />
                  {aiError && (
                    <p style={{ color: 'red', marginTop: '8px' }}>{aiError}</p>
                  )}
                  <Tooltip
                      title={
                        <div style={{ fontSize: '1.5em' }}>
                          <p>Bạn có thể tạo task con bằng cách bắt đầu và kết thúc bằng dấu +.</p>
                          <p>VD: +công việc 1+.</p>
                        </div>
                      }
                      arrow
                      placement="right"
                    >
                      <IconButton
                        style={{
                          position: 'absolute',
                          top: 0,
                          right: 0,
                          padding: 4,
                        }}
                        color="default"
                      >
                        <InfoIcon />
                      </IconButton>
                    </Tooltip>
                  </div>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Box>

        {/* Footer của dialog tạo công việc */}
        <div style={{ borderTop: '2px solid var(--background_1)', padding: 16, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={handleClose}>Thoát</Button>
          <Button onClick={handleSave} variant="contained" color="primary">
            Tạo công việc
          </Button>
        </div>
      </Dialog>
      {/* Dialog sau: Thông báo (chỉ  khi form chưa đủ hoặc gọi API lỗi) */}
      <Dialog open={openx} onClose={handleClosex} maxWidth="sm" fullWidth>
        <div className="text_2" style={{ borderBottom: '2px solid var(--background_1)', padding: 16 }}>
          Thông báo
        </div>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: '16px' }}>
          <p className="text_3_m">{mesE}</p>
        </Box>
        <div style={{ borderTop: '2px solid var(--background_1)', padding: '8px 16px', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={handleClosex} variant="contained" color="primary">
            Tiếp tục
          </Button>
        </div>
      </Dialog>
      {/* Confirmation Dialog */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="sm" fullWidth>
        <div className="text_2" style={{ borderBottom: '2px solid var(--background_1)', padding: 16 }}>
          Xác nhận
        </div>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, p: '16px' }}>
          <p className="text_3_m">Bạn có muốn tạo công việc con này không?</p>
          {subTasks.length > 0 && (
            <p className="text_3_m">
              Có {subTasks.length} task con: {subTasks.join(', ')}
            </p>
          )}
        </Box>
        <div style={{ borderTop: '2px solid var(--background_1)', padding: '8px 16px', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button onClick={() => setConfirmOpen(false)}>Hủy</Button>
          <Button onClick={handleConfirmSave} variant="contained" color="primary">
            Xác nhận
          </Button>
        </div>
      </Dialog>
      {/* Loading Backdrop */}
      <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 2000 }} open={isLoading}>
        <CircularProgress color="inherit" />
      </Backdrop>
    </>
  );
}