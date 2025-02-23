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

import Noti from '@/components/(big)/noti';
import { convertTime, formatDateToDDMMYYYY, getFtoF } from '@/function';
import fetchApi from '@/utils/fetchApi';

export default function Detail({ open, onClose, jobData, datauser, me }) {

  // Thông báo hiển thị khi thao tác
  const [noti, setNoti] = useState(false);
  const [status, setStatus] = useState(false);
  const [mes, setMes] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [opencliem, setOpencliem] = useState(false);

  // Tạo state trung gian để lưu dữ liệu hiển thị
  const [taskData, setTaskData] = useState(null);

  // useEffect kiểm soát việc fetch dữ liệu
  useEffect(() => {
    // Nếu không có jobData => không hiển thị gì
    if (!jobData) {
      setTaskData(null);
      return;
    }

    // Trường hợp jobData đã có sẵn _id => hiển thị luôn
    if (jobData._id) {
      setTaskData(jobData);
      return;
    }

    // Ngược lại, nếu không có _id nhưng có jobData.data => ta fetch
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

    // Trường hợp còn lại (có thể không có data hoặc open = false)
    setTaskData(null);
  }, [open, jobData]);

  // Nếu sau khi xử lý mà vẫn chưa có dữ liệu => không hiển thị
  if (!taskData) {
    return null;
  }

  // Từ đây trở xuống, dùng taskData để hiển thị
  // -------------------------------------------------
  const page_me = me === taskData.createdBy;
  const avt =
    getFtoF(taskData.createdBy, datauser, '_id')[0]?.Avt ||
    'https://lh3.googleusercontent.com/d/1Y-Dl9lHv4b4XjMZ5gW2DoRsC01UnAMn_';

  const statusmore =
    new Date(taskData.deadline) <= new Date() ? 'Đã hết hạn' : 'Còn hiệu lực';

  const stage = taskData.checkdone?.some((t) => t.status === 4)
    ? 5
    : taskData.done
    ? 4
    : taskData.doer
    ? 3
    : taskData.status
    ? 2
    : 1;

  // ------------------ Các hàm xử lý sự kiện ------------------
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

  const taskmore_checkdone = async () => {
    setIsLoading(true);
    try {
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
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // ------------------ Render giao diện ------------------
  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
        <div style={{ display: 'flex' }}>
          <div
            style={{
              width: 300,
              borderRight: 'thin solid var(--border)',
              padding: 16,
            }}
          >
            {/* Giai đoạn tạo công việc */}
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
                    background: stage === 0 ? 'green' : stage > 0 ? 'var(--main)' : 'gray',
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
            {/* Giai chờ quản lý duyệt */}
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
                    background: stage === 1 ? 'green' : stage > 1 ? 'var(--main)' : 'gray',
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
                          taskData.checkdone.filter((t) => t.status === 0)[0].at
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
                          taskData.checkdone.filter((t) => t.status === 0)[0].doer,
                          datauser,
                          '_id'
                        )[0]?.Name
                      }
                    </p>
                  </>
                ) : (
                  <p
                    className="text_5"
                    style={{ margin: '3px 0', fontWeight: 400 }}
                  >
                    Đang chờ ...
                  </p>
                )}
              </div>
            </div>
            {/* Giai chờ người thực hiện */}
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
                    background: stage === 2 ? 'green' : stage > 2 ? 'var(--main)' : 'gray',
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
                          taskData.checkdone.filter(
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
                          taskData.checkdone.filter(
                            (t) => t.doer === taskData.doer && t.status === 1
                          )[0].doer,
                          datauser,
                          '_id'
                        )[0]?.Name
                      }
                    </p>
                  </>
                ) : (
                  <p
                    className="text_5"
                    style={{ margin: '3px 0', fontWeight: 400 }}
                  >
                    Đang chờ ...
                  </p>
                )}
              </div>
            </div>
            {/* Bắt đầu thực hiện */}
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
                    background: stage === 3 ? 'green' : stage > 3 ? 'var(--main)' : 'gray',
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
                          taskData.checkdone.filter(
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
                          taskData.checkdone.filter(
                            (t) => t.doer === taskData.doer && t.status === 3
                          )[0].doer,
                          datauser,
                          '_id'
                        )[0]?.Name
                      }
                    </p>
                  </>
                ) : (
                  <p
                    className="text_5"
                    style={{ margin: '3px 0', fontWeight: 400 }}
                  >
                    Đang chờ ...
                  </p>
                )}
              </div>
            </div>
            {/* Hoàn thành */}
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
                          taskData.checkdone.filter(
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
                          taskData.checkdone.filter(
                            (t) => t.doer === taskData.doer && t.status === 4
                          )[0].doer,
                          datauser,
                          '_id'
                        )[0]?.Name
                      }
                    </p>
                  </>
                ) : (
                  <p
                    className="text_5"
                    style={{ margin: '3px 0', fontWeight: 400 }}
                  >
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
                        new Date(taskData.deadline) <= new Date() ? 'red' : 'green',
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
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  borderTop: 'thin solid var(--border)',
                  paddingTop: 12,
                }}
              >
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <ContactsRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
                  <p className="text_4_m" style={{ margin: '8px 0' }}>
                    <strong>Liên hệ: </strong>{' '}
                    {taskData.contact || 'Không có thông tin'}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <EventNoteRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
                  <p className="text_4_m" style={{ margin: '8px 0' }}>
                    <strong>Ngày hết hạn: </strong>
                    {formatDateToDDMMYYYY(taskData.deadline) || 'Không có thông tin'}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <SourceRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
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

              {taskData.link && (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <FolderRoundedIcon sx={{ color: 'var(--text)' }} fontSize="small" />
                    <p className="text_4_m" style={{ margin: '3px 0' }}>
                      <strong>Link thư mục: </strong> {taskData.link}
                    </p>
                  </div>
                </div>
              )}
            </div>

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
                  {/* Nếu chưa bị checkdone = 4 (tức là chưa duyệt hoàn thành) */}
                  {!taskData.checkdone.some((t) => t.status === 4) && (
                    <>
                      {taskData.doer && taskData.done ? (
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={taskmore_checkdone}
                          size="small"
                        >
                          Duyệt hoàn thành
                        </Button>
                      ) : null}
                    </>
                  )}

                  {/* Nút hoàn thành cho người thực hiện */}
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
                      ) : taskData.checkdone.some((t) => t.status === 4) ? (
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

                  {/* Nút xin thực hiện (nếu chưa có doer) */}
                  {!taskData.doer &&
                    me !== taskData.createdBy &&
                    !taskData.checkdone.some((t) => t.status === 1 && t.doer === me) && (
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={taskmore_claim}
                        size="small"
                      >
                        Xin thực hiện
                      </Button>
                    )}

                  {/* Nút Duyệt thực hiện (nếu là người tạo) */}
                  {page_me && !taskData.doer && (
                    <>
                      {taskData.checkdone.some((t) => t.status === 1) && (
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={() => setOpencliem(true)}
                          size="small"
                        >
                          Duyệt thực hiện (
                          {taskData.checkdone.filter((t) => t.status === 1).length})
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

      {/* Dialog Duyệt người thực hiện */}
      <Dialog open={opencliem} onClose={() => setOpencliem(false)} fullWidth maxWidth="sm">
        <div style={{ height: '80vh', display: 'flex', flexDirection: 'column' }}>
          <p className="text_3_m" style={{ padding: 16, borderBottom: 'thin solid var(--border)' }}>
            Danh sách người xin thực hiện
          </p>
          <div
            style={{ flex: 1, background: 'var(--background)', overflow: 'hidden', overflowY: 'auto' }}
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

      {/* Thông báo */}
      <Noti
        open={noti}
        onClose={() => {
          setNoti(false);
          window.location.reload();
        }}
        status={status}
        mes={mes}
      />

      {/* Loading */}
      <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 2000 }} open={isLoading}>
        <CircularProgress color="inherit" />
      </Backdrop>
    </>
  );
}
