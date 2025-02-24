'use client';

import { useEffect, useState } from 'react';
import { Dialog, Box, Stack, Button } from '@mui/material';
import WorkRoundedIcon from '@mui/icons-material/WorkRounded';
import PaidRoundedIcon from '@mui/icons-material/PaidRounded';
import SourceRoundedIcon from '@mui/icons-material/SourceRounded';
import Image from 'next/image';
import CircularProgress from '@mui/material/CircularProgress';
import Backdrop from '@mui/material/Backdrop';
import FolderRoundedIcon from '@mui/icons-material/FolderRounded';
import ContactsRoundedIcon from '@mui/icons-material/ContactsRounded';
import EventNoteRoundedIcon from '@mui/icons-material/EventNoteRounded';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';

import Noti from '@/components/(big)/noti';
import { convertTime, formatDateToDDMMYYYY, getFtoF } from '@/function';
import fetchApi from '@/utils/fetchApi';
import { Re_Task_Read_One } from '@/data/getdata';

export default function Detail({ open, onClose, jobData, datauser, me }) {
  // Thông báo hiển thị khi thao tác
  const [noti, setNoti] = useState(false);
  const [status, setStatus] = useState(false);
  const [mes, setMes] = useState('');

  // Loading
  const [isLoading, setIsLoading] = useState(false);

  // Dialog duyệt người thực hiện
  const [opencliem, setOpencliem] = useState(false);

  // Dialog đánh giá điểm (nếu có sub)
  const [pointDialogOpen, setPointDialogOpen] = useState(false);

  // Giá trị điểm đánh giá khi có sub
  const [value, setValue] = useState('0');

  // Dữ liệu công việc
  const [taskData, setTaskData] = useState(null);

  // Fetch dữ liệu khi `jobData` thay đổi hoặc dialog mở
  useEffect(() => {
    if (!jobData) {
      setTaskData(null);
      return;
    }

    // Trường hợp jobData đã có _id => hiển thị luôn
    if (jobData._id) {
      setTaskData(jobData);
      return;
    }

    // Ngược lại, nếu chưa có _id nhưng có jobData.data => cần fetch
    if (!jobData._id && jobData.data && open) {
      const fetchData = async () => {
        try {
          setIsLoading(true);
          const response = await fetchApi('/task_more_one', {
            method: 'POST',
            body: { _id: jobData.data },
          });
          setTaskData(response[0]);
        } catch (error) {
          console.error('Error fetching data:', error);
          setTaskData(null);
        } finally {
          setIsLoading(false);
        }
      };

      fetchData();
      return;
    }

    // Nếu không có gì => không hiển thị
    setTaskData(null);
  }, [open, jobData]);

  // Nếu sau khi xử lý mà vẫn chưa có dữ liệu => không hiển thị
  if (!taskData) {
    return null;
  }

  // Mảng tuỳ chọn đánh giá (nếu có sub)
  const options = Array.from(
    { length: taskData?.point ? taskData.point + 1 : 11 },
    (_, i) => i.toString()
  );

  // Kiểm tra xem có phải người tạo công việc không
  const page_me = me === taskData.createdBy;

  // Avatar người tạo
  const avt =
    getFtoF(taskData.createdBy, datauser, '_id')[0]?.Avt ||
    'https://lh3.googleusercontent.com/d/1Y-Dl9lHv4b4XjMZ5gW2DoRsC01UnAMn_';

  // Xác định công việc còn hạn hay không
  const statusmore =
    new Date(taskData.deadline) <= new Date() ? 'Đã hết hạn' : 'Còn hiệu lực';

  // Tính stage hiển thị
  const stage = taskData.checkdone?.some((t) => t.status === 4)
    ? 5
    : taskData.done
    ? 4
    : taskData.doer
    ? 3
    : taskData.status
    ? 2
    : 1;

  // ===================== CÁC HÀM XỬ LÝ SỰ KIỆN =====================

  // Người dùng bấm nút "Xin thực hiện"
  const taskmore_claim = async () => {
    setIsLoading(true);
    try {
      let res = await fetch('/api/taskmore_claim', {
        method: 'POST',
        body: JSON.stringify({ id: taskData._id }),
      });
      res = await res.json();
      if (res.air === 2) {
        setStatus(true);
        setMes(res.mes);
        setNoti(true);
      } else {
        setStatus(false);
        setMes(res.mes);
        setNoti(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Quản lý duyệt người xin thực hiện
  const check2 = async (t) => {
    setIsLoading(true);
    try {
      let res = await fetch('/api/taskmore_claim2', {
        method: 'POST',
        body: JSON.stringify({ id: taskData._id, doer: t.doer }),
      });
      res = await res.json();
      if (res.air === 2) {
        setOpencliem(false);
        setStatus(true);
        setMes(res.mes);
        setNoti(true);
      } else {
        setOpencliem(false);
        setStatus(false);
        setMes(res.mes);
        setNoti(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Người thực hiện bấm "Hoàn thành"
  const taskmore_done = async () => {
    setIsLoading(true);
    try {
      let res = await fetch('/api/taskmore_done', {
        method: 'POST',
        body: JSON.stringify({ id: taskData._id, doer: taskData.doer }),
      });
      res = await res.json();
      if (res.air === 2) {
        setStatus(true);
        setMes(res.mes);
        setNoti(true);
      } else {
        setStatus(false);
        setMes(res.mes);
        setNoti(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Quản lý duyệt "Hoàn thành"
  const taskmore_checkdone = async () => {
    setIsLoading(true);
    try {
      if (taskData.sub) {
        
        let res = await fetch('/api/taskmore_checkdone', {
          method: 'POST',
          body: JSON.stringify({
            id: taskData._id,
            doer: taskData.doer,
            point: value, // Lấy từ state value, thay vì state mở dialog
          }),
        });
        res = await res.json();
        if (res.air === 2) {
          setStatus(true);
          setMes(res.mes);
          setNoti(true);
        } else {
          setStatus(false);
          setMes(res.mes);
          setNoti(true);
        }
        Re_Task_Read_One(taskData.sub)
        window.location.reload()
      } else {
        // Không có sub => duyệt bình thường
        let res = await fetch('/api/taskmore_checkdone', {
          method: 'POST',
          body: JSON.stringify({ id: taskData._id, doer: taskData.doer }),
        });
        res = await res.json();
        if (res.air === 2) {
          setStatus(true);
          setMes(res.mes);
          setNoti(true);
        } else {
          setStatus(false);
          setMes(res.mes);
          setNoti(true);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
      // Đóng dialog đánh giá (nếu đang mở)
      setPointDialogOpen(false);
    }
  };

  // ===================== GIAO DIỆN RENDER =====================
  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
        <div style={{ display: 'flex' }}>
          {/* Cột trái: dòng thời gian */}
          <div
            style={{
              width: 300,
              borderRight: 'thin solid var(--border)',
              padding: 16,
            }}
          >
            {/* Giai đoạn 1: Đăng tải */}
            <div style={{ display: 'flex', gap: 8 }}>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  alignItems: 'center',
                  minHeight: 50,
                }}
              >
                <div
                  style={{
                    marginTop: 2,
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background:
                      stage === 0 ? 'green' : stage > 0 ? 'var(--main)' : 'gray',
                  }}
                ></div>
                <div
                  style={{
                    flex: 1,
                    width: 2,
                    background: stage > 0 ? 'var(--main)' : 'gray',
                    marginBottom: 2,
                  }}
                ></div>
              </div>
              <div style={{ marginBottom: 8 }}>
                <p className="text_4">Đăng tải công việc</p>
                <p className="text_5" style={{ margin: '3px 0', fontWeight: 400 }}>
                  <strong>Thời gian:</strong> {convertTime(taskData.createdAt)}
                </p>
                <p className="text_5" style={{ margin: '3px 0', fontWeight: 400 }}>
                  <strong>Người thực hiện: </strong>
                  {getFtoF(taskData.createdBy, datauser, '_id')[0]?.Name}
                </p>
              </div>
            </div>

            {/* Giai đoạn 2: Duyệt đăng tải */}
            <div style={{ display: 'flex', gap: 8 }}>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  alignItems: 'center',
                  minHeight: 50,
                }}
              >
                <div
                  style={{
                    marginTop: 2,
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background:
                      stage === 1 ? 'green' : stage > 1 ? 'var(--main)' : 'gray',
                  }}
                ></div>
                <div
                  style={{
                    flex: 1,
                    width: 2,
                    background: stage > 1 ? 'var(--main)' : 'gray',
                    marginBottom: 2,
                  }}
                ></div>
              </div>
              <div style={{ marginBottom: 8 }}>
                <p className="text_4">Duyệt đăng tải</p>
                {stage > 1 ? (
                  <>
                    <p
                      className="text_5"
                      style={{ margin: '3px 0', fontWeight: 400 }}
                    >
                      <strong>Thời gian: </strong>
                      {
                        convertTime(
                          taskData.checkdone?.filter((t) => t.status === 0)[0].at
                        )
                      }
                    </p>
                    <p
                      className="text_5"
                      style={{ margin: '3px 0', fontWeight: 400 }}
                    >
                      <strong>Người thực hiện: </strong>
                      {
                        getFtoF(
                          taskData.checkdone?.filter((t) => t.status === 0)[0].doer,
                          datauser,
                          '_id'
                        )[0]?.Name
                      }
                    </p>
                  </>
                ) : (
                  <p className="text_5" style={{ margin: '3px 0', fontWeight: 400 }}>
                    Đang chờ ...
                  </p>
                )}
              </div>
            </div>

            {/* Giai đoạn 3: Duyệt thực hiện */}
            <div style={{ display: 'flex', gap: 8 }}>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  alignItems: 'center',
                  minHeight: 50,
                }}
              >
                <div
                  style={{
                    marginTop: 2,
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background:
                      stage === 2 ? 'green' : stage > 2 ? 'var(--main)' : 'gray',
                  }}
                ></div>
                <div
                  style={{
                    flex: 1,
                    width: 2,
                    background: stage > 2 ? 'var(--main)' : 'gray',
                    marginBottom: 2,
                  }}
                ></div>
              </div>
              <div style={{ marginBottom: 8 }}>
                <p className="text_4">Duyệt thực hiện</p>
                {stage > 2 ? (
                  <>
                    <p
                      className="text_5"
                      style={{ margin: '3px 0', fontWeight: 400 }}
                    >
                      <strong>Thời gian: </strong>
                      {
                        convertTime(
                          taskData.checkdone?.filter(
                            (t) => t.doer === taskData.doer && t.status === 1
                          )[0].at
                        )
                      }
                    </p>
                    <p
                      className="text_5"
                      style={{ margin: '3px 0', fontWeight: 400 }}
                    >
                      <strong>Người thực hiện: </strong>
                      {
                        getFtoF(
                          taskData.checkdone?.filter(
                            (t) => t.doer === taskData.doer && t.status === 1
                          )[0].doer,
                          datauser,
                          '_id'
                        )[0]?.Name
                      }
                    </p>
                  </>
                ) : (
                  <p className="text_5" style={{ margin: '3px 0', fontWeight: 400 }}>
                    Đang chờ ...
                  </p>
                )}
              </div>
            </div>

            {/* Giai đoạn 4: Bắt đầu thực hiện */}
            <div style={{ display: 'flex', gap: 8 }}>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  alignItems: 'center',
                  minHeight: 50,
                }}
              >
                <div
                  style={{
                    marginTop: 2,
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background:
                      stage === 3 ? 'green' : stage > 3 ? 'var(--main)' : 'gray',
                  }}
                ></div>
                <div
                  style={{
                    flex: 1,
                    width: 2,
                    background: stage > 3 ? 'var(--main)' : 'gray',
                    marginBottom: 2,
                  }}
                ></div>
              </div>
              <div style={{ marginBottom: 8 }}>
                <p className="text_4">Bắt đầu thực hiện</p>
                {stage > 3 ? (
                  <>
                    <p
                      className="text_5"
                      style={{ margin: '3px 0', fontWeight: 400 }}
                    >
                      <strong>Thời gian: </strong>
                      {
                        convertTime(
                          taskData.checkdone?.filter(
                            (t) => t.doer === taskData.doer && t.status === 3
                          )[0].at
                        )
                      }
                    </p>
                    <p
                      className="text_5"
                      style={{ margin: '3px 0', fontWeight: 400 }}
                    >
                      <strong>Người thực hiện: </strong>
                      {
                        getFtoF(
                          taskData.checkdone?.filter(
                            (t) => t.doer === taskData.doer && t.status === 3
                          )[0].doer,
                          datauser,
                          '_id'
                        )[0]?.Name
                      }
                    </p>
                  </>
                ) : (
                  <p className="text_5" style={{ margin: '3px 0', fontWeight: 400 }}>
                    Đang chờ ...
                  </p>
                )}
              </div>
            </div>

            {/* Giai đoạn 5: Hoàn thành */}
            <div style={{ display: 'flex', gap: 8 }}>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  alignItems: 'center',
                  minHeight: 50,
                }}
              >
                <div
                  style={{
                    marginTop: 2,
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background: stage >= 4 ? 'green' : 'gray',
                  }}
                ></div>
              </div>
              <div>
                {stage > 4 ? (
                  <p className="text_4">Đã hoàn thành</p>
                ) : (
                  <p className="text_4">Chờ duyệt công việc</p>
                )}
                {stage > 4 ? (
                  <>
                    <p
                      className="text_5"
                      style={{ margin: '3px 0', fontWeight: 400 }}
                    >
                      <strong>Thời gian: </strong>
                      {
                        convertTime(
                          taskData.checkdone?.filter(
                            (t) => t.doer === taskData.doer && t.status === 4
                          )[0].at
                        )
                      }
                    </p>
                    <p
                      className="text_5"
                      style={{ margin: '3px 0', fontWeight: 400 }}
                    >
                      <strong>Người thực hiện: </strong>
                      {
                        getFtoF(
                          taskData.checkdone?.filter(
                            (t) => t.doer === taskData.doer && t.status === 4
                          )[0].doer,
                          datauser,
                          '_id'
                        )[0]?.Name
                      }
                    </p>
                  </>
                ) : (
                  <p className="text_5" style={{ margin: '3px 0', fontWeight: 400 }}>
                    Đang chờ ...
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Khối nội dung bên phải */}
          <div style={{ flex: 1 }}>
            <div
              style={{
                padding: 12,
                display: 'flex',
                gap: 16,
                alignItems: 'center',
                paddingBottom: 0,
              }}
            >
              <div>
                <Image
                  alt="Company Logo"
                  src={avt}
                  width={42}
                  height={42}
                  style={{ borderRadius: 3, border: 'thin solid var(--border)' }}
                />
              </div>
              <Box>
                <p className="text_4">
                  {taskData.name}{' '}
                  <span
                    className="text_4"
                    style={{
                      color:
                        new Date(taskData.deadline) <= new Date()
                          ? 'red'
                          : 'green',
                    }}
                  >
                    ( {statusmore} )
                  </span>
                </p>
                <p className="text_4_m" style={{ margin: '3px 0' }}>
                  <strong>Người đăng tuyển:</strong>{' '}
                  {getFtoF(taskData.createdBy, datauser, '_id')[0]?.Name}
                </p>
              </Box>
            </div>

            <div style={{ padding: '12px' }}>
              {/* Liên hệ */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  borderTop: 'thin solid var(--border)',
                  paddingTop: 12,
                }}
              >
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <ContactsRoundedIcon
                    sx={{ color: 'var(--text)' }}
                    fontSize="small"
                  />
                  <p className="text_4_m" style={{ margin: '8px 0' }}>
                    <strong>Liên hệ: </strong>
                    {taskData.contact || 'Không có thông tin'}
                  </p>
                </div>
              </div>

              {/* Ngày hết hạn */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <EventNoteRoundedIcon
                    sx={{ color: 'var(--text)' }}
                    fontSize="small"
                  />
                  <p className="text_4_m" style={{ margin: '8px 0' }}>
                    <strong>Ngày hết hạn: </strong>
                    {formatDateToDDMMYYYY(taskData.deadline) ||
                      'Không có thông tin'}
                  </p>
                </div>
              </div>

              {/* Mô tả công việc */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <SourceRoundedIcon
                    sx={{ color: 'var(--text)' }}
                    fontSize="small"
                  />
                  <p className="text_4" style={{ margin: '8px 0' }}>
                    Mô tả công việc:
                  </p>
                </div>
                <div
                  style={{
                    color: '#777',
                    fontSize: 14,
                    padding: '0 8px',
                    marginBottom: 4,
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'break-word',
                    width: '100%',
                    lineHeight: 1.5,
                  }}
                >
                  {taskData.description || 'Không có thông tin'}
                </div>
              </div>

              {/* Yêu cầu */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <WorkRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
                  <p className="text_4" style={{ margin: '3px 0' }}>
                    Yêu cầu:
                  </p>
                </div>
                <div
                  style={{
                    color: '#777',
                    fontSize: 14,
                    padding: '0 8px',
                    marginBottom: 4,
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'break-word',
                    width: '100%',
                    lineHeight: 1.5,
                  }}
                >
                  {taskData.request || 'Không có thông tin'}
                </div>
              </div>

              {/* Quyền lợi */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <PaidRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
                  <p className="text_4" style={{ margin: '3px 0' }}>
                    Quyền lợi:
                  </p>
                </div>
                <div
                  style={{
                    color: '#777',
                    fontSize: 14,
                    padding: '0 8px',
                    marginBottom: 4,
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'break-word',
                    width: '100%',
                    lineHeight: 1.5,
                  }}
                >
                  Cộng {taskData.point} điểm đánh giá công việc
                  <br />
                  {taskData.interest || 'Không có thông tin'}
                </div>
              </div>

              {/* Link thư mục */}
              {taskData.link && (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <FolderRoundedIcon
                      sx={{ color: 'var(--text)' }}
                      fontSize="small"
                    />
                    <p className="text_4_m" style={{ margin: '3px 0' }}>
                      <strong>Link thư mục: </strong>
                      {taskData.link}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Footer button (nếu công việc đã được duyệt đăng tải) */}
            {taskData.status && (
              <div style={{ padding: 12 }}>
                <div
                  style={{
                    borderTop: 'thin solid var(--border)',
                    paddingTop: 12,
                    display: 'flex',
                    gap: 12,
                  }}
                >
                  {/* Nút "Duyệt hoàn thành" cho người tạo, khi chưa có ai check status=4 */}
                  {!taskData.checkdone?.some((t) => t.status === 4) && page_me && (
                    <>
                      {taskData.doer && taskData.done ? (
                        <Button
                          variant="contained"
                          color="primary"
                          size="small"
                          onClick={() => {
                            if (taskData.sub) {
                              setPointDialogOpen(true);
                            } else {
                              taskmore_checkdone();
                            }
                          }}
                        >
                          Duyệt hoàn thành
                        </Button>
                      ) : null}
                    </>
                  )}

                  {/* Nút "Hoàn thành" cho người thực hiện */}
                  {me === taskData.doer && (
                    <>
                      {!taskData.done ? (
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={taskmore_done}
                          size="small"
                        >
                          Hoàn thành
                        </Button>
                      ) : taskData.checkdone?.some((t) => t.status === 4) ? (
                        <p
                          style={{
                            padding: '12px 16px',
                            background: '#00c554',
                            color: 'white',
                            borderRadius: 3,
                            cursor: 'auto',
                          }}
                          className="text_4"
                        >
                          Đã hoàn thành
                        </p>
                      ) : (
                        <p
                          style={{
                            padding: '12px 16px',
                            background: '#dddddd',
                            borderRadius: 3,
                            cursor: 'auto',
                          }}
                          className="text_4"
                        >
                          Đang chờ duyệt...
                        </p>
                      )}
                    </>
                  )}

                  {/* Nút "Xin thực hiện" (nếu chưa có người thực hiện) */}
                  {!taskData.doer &&
                    me !== taskData.createdBy &&
                    !taskData.checkdone?.some((t) => t.status === 1 && t.doer === me) && (
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={taskmore_claim}
                        size="small"
                      >
                        Xin thực hiện
                      </Button>
                    )}

                  {/* Nút "Duyệt thực hiện" (nếu là người tạo và chưa có doer) */}
                  {page_me && !taskData.doer && (
                    <>
                      {taskData.checkdone?.some((t) => t.status === 1) && (
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={() => setOpencliem(true)}
                          size="small"
                        >
                          Duyệt thực hiện (
                          {taskData.checkdone?.filter((t) => t.status === 1).length}
                          )
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </Dialog>

      {/* Dialog duyệt người thực hiện */}
      <Dialog
        open={opencliem}
        onClose={() => setOpencliem(false)}
        fullWidth
        maxWidth="sm"
      >
        <div style={{ height: '80vh', display: 'flex', flexDirection: 'column' }}>
          <p
            className="text_3_m"
            style={{ padding: 16, borderBottom: 'thin solid var(--border)' }}
          >
            Danh sách người xin thực hiện
          </p>
          <div
            style={{
              flex: 1,
              background: 'var(--background)',
              overflow: 'hidden',
              overflowY: 'auto',
            }}
            className="Wrap_Scroll"
          >
            {taskData.checkdone?.filter((t) => t.status === 1).length ? (
              <>
                {taskData.checkdone
                  ?.filter((t) => t.status === 1)
                  .map((t, index) => (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        gap: 16,
                        padding: 12,
                        borderBottom: 'thin solid var(--border)',
                        alignItems: 'center',
                      }}
                    >
                      <div
                        style={{
                          height: 40,
                          width: 40,
                          borderRadius: 50,
                          overflow: 'hidden',
                          border: 'thin solid var(--border)',
                        }}
                      >
                        <Image
                          width={39}
                          height={39}
                          style={{ objectFit: 'cover', objectPosition: 'center' }}
                          alt="avt"
                          src={
                            getFtoF(t.doer, datauser, '_id')[0]?.Avt
                              ? getFtoF(t.doer, datauser, '_id')[0].Avt
                              : 'https://lh3.googleusercontent.com/d/1Y-Dl9lHv4b4XjMZ5gW2DoRsC01UnAMn_'
                          }
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <p className="text_4" style={{ marginBottom: 3 }}>
                          {getFtoF(t.doer, datauser, '_id')[0]?.Name}
                        </p>
                        <p className="text_5" style={{ fontWeight: 500 }}>
                          Thời gian xin: {convertTime(t.at)}
                        </p>
                      </div>
                      <div style={{ alignContent: 'center' }}>
                        <p
                          className="text_5"
                          onClick={() => check2(t)}
                          style={{
                            background: 'var(--main)',
                            borderRadius: 4,
                            color: 'white',
                            padding: '8px 12px',
                            fontWeight: 500,
                            cursor: 'pointer',
                          }}
                        >
                          Duyệt
                        </p>
                      </div>
                    </div>
                  ))}
              </>
            ) : null}
          </div>
        </div>
      </Dialog>

      {/* Dialog đánh giá công việc (nếu có sub) */}
      <Dialog
        open={pointDialogOpen}
        onClose={() => setPointDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <div>
          <p
            className="text_3"
            style={{ padding: 18, borderBottom: 'thin solid var(--border)' }}
          >
            Đánh giá công việc
          </p>
          <div style={{ padding: 12 }}>
            <Autocomplete
              value={value}
              onChange={(event, newValue) => {
                if (newValue !== null) {
                  setValue(newValue);
                }
              }}
              disableClearable
              options={options}
              renderInput={(params) => (
                <TextField size="small" {...params} label="Chọn điểm" />
              )}
              sx={{ width: '100%' }}
            />
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: 12,
              borderTop: 'thin solid var(--border)',
            }}
          >
            <p
              onClick={() => setPointDialogOpen(false)}
              style={{
                cursor: 'pointer',
                padding: '8px 12px',
                background: '#a0a0a0',
                borderRadius: 3,
                color: 'white',
                fontWeight: 400,
              }}
              className="text_4"
            >
              Quay lại
            </p>
            <p
              style={{
                cursor: 'pointer',
                padding: '8px 12px',
                background: '#119500',
                borderRadius: 3,
                color: 'white',
                fontWeight: 400,
              }}
              className="text_4"
              onClick={taskmore_checkdone}
            >
              Tiếp tục
            </p>
          </div>
        </div>
      </Dialog>

      {/* Thông báo */}
      <Noti
        open={noti}
        onClose={() => {
          setNoti(false);
          // Reload trang (tùy logic của bạn)
          window.location.reload();
        }}
        status={status}
        mes={mes}
      />

      {/* Loading */}
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 2000 }}
        open={isLoading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    </>
  );
}
