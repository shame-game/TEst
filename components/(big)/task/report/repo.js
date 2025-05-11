'use client';

import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import {
    Dialog,
    DialogContent,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    IconButton,
    Typography,
    CircularProgress,
    Backdrop
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Link from 'next/link';
import styles from './index.module.css';
import Noti from '@/components/(big)/noti';
import { Re_User_Read_All } from '@/data/getdata';
import { useRouter } from 'next/navigation';
const fmt = d => dayjs(d).format('DD/MM/YYYY');

export default function ReportPopup({
    trigger,
    open: openProp,
    onOpenChange,
    status,
    user
}) {
    console.log(user);
    
    const router = useRouter();
    const [internalOpen, setInternalOpen] = useState(false);
    const isCtrl = openProp !== undefined;
    const open = isCtrl ? openProp : internalOpen;
    const setOpen = v => (isCtrl ? onOpenChange?.(v) : setInternalOpen(v));

    const [loading, setLoading] = useState(false);
    const [notiOpen, setNotiOpen] = useState(false);
    const [notiStatus, setNotiStatus] = useState(false);
    const [notiMes, setNotiMes] = useState('');
    const [fetchedTasks, setFetchedTasks] = useState([]);
    const [taskLoading, setTaskLoading] = useState(false);
    const [taskError, setTaskError] = useState('');

    // Fetch data every time popup opens
    useEffect(() => {
        const fetchTasks = async () => {
            if (!user?._id || !open) return;
            setTaskLoading(true);
            setFetchedTasks([]);
            setTaskError('');

            try {
                const res = await fetch('https://api-dm-six.vercel.app/api/getTask_user', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id: user._id })
                });
                const data = await res.json();
                if (data.x === 2) {
                    setFetchedTasks(data.data);
                } else {
                    setTaskError(data.m || 'Không thể lấy dữ liệu công việc');
                }
            } catch {
                setTaskError('Lỗi khi gọi API công việc');
            } finally {
                setTaskLoading(false);
            }
        };

        fetchTasks();
    }, [open, user?._id]);

    const handleSendEmail = async () => {
        try {
            setLoading(true);
            const res = await fetch('https://api-dm-six.vercel.app/api/sendEmail', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: user._id })
            });
            const data = await res.json();

            setNotiStatus(data.x === 2);
            setNotiMes(data.m);
        } catch {
            setNotiStatus(false);
            setNotiMes('Có lỗi xảy ra khi gửi email!');
        } finally {
            setNotiOpen(true);
            setLoading(false);
        }
    };

    const handleToggleSendEmail = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/user_u_sendmail', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ _id: user._id })
            });
            const data = await res.json();
            if (data.x === 2) {
                Re_User_Read_All()
                router.refresh()
            }
            setNotiStatus(data.x === 2);
            setNotiMes(data.m);
        } catch {
            setNotiStatus(false);
            setNotiMes('Lỗi khi cập nhật trạng thái gửi email!');
        } finally {
            setNotiOpen(true);
            setLoading(false);
        }
    };

    // ==== THỐNG KÊ ====
    let completed = 0;
    let waiting = 0;
    let doing = 0;

    fetchedTasks.forEach(project => {
        project.subtasks.forEach(sub => {
            const lastCheck = sub.checkdone?.at(-1);
            const isApproved = lastCheck?.status === true;
            const isWaiting = !lastCheck || lastCheck.status === false;

            if (sub.done) {
                if (isApproved) completed++;
                else if (isWaiting) waiting++;
            } else if (isWaiting) {
                doing++;
            }
        });
    });

    return (
        <>
            <IconButton onClick={() => setOpen(true)} className={styles.trigger}>
                {status ? svgY : svgX}
            </IconButton>

            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="lg" fullWidth>
                <div className={styles.titleBar}>
                    <p className="text_3" style={{ color: '#0060c1' }}>
                        Báo cáo công việc tháng {getReportMonth().month}
                    </p>
                    <div style={{ display: 'flex', gap: 16 }}>
                        <div onClick={handleToggleSendEmail} style={{
                            display: 'flex', gap: 8, padding: '8px 16px',
                            background: 'white', borderRadius: 5, border: '1px solid gray',
                            alignItems: 'center', boxShadow: 'rgba(0,0,0,0.1) 0px 4px 12px',
                            cursor: 'pointer'
                        }}>
                            {status ? svgY : svgX}
                            <p style={{ fontSize: 14, color: 'gray' }}>{status ? 'Đang bật' : 'Đang tắt'}</p>
                        </div>
                        <div onClick={handleSendEmail} style={{
                            display: 'flex', gap: 8, padding: '8px 16px', background: '#0060c1',
                            borderRadius: 5, color: 'white', cursor: 'pointer',
                            alignItems: 'center', boxShadow: 'rgba(0,0,0,0.1) 0px 4px 12px'
                        }}>
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" height={16} fill="white">
                                <path d="M498.1 5.6c10.1 7 15.4 19.1 13.5 31.2l-64 416c-1.5 9.7-7.4 18.2-16 23s-18.9 5.4-28 1.6L284 427.7l-68.5 74.1c-8.9 9.7-22.9 12.9-35.2 8.1S160 493.2 160 480v-83.6c0-4 1.5-7.8 4.2-10.8L331.8 202.8c5.8-6.3 5.6-16-.4-22s-15.7-6.4-22-.7L106 360.8 17.7 316.6C7.1 311.3.3 300.7 0 288.9s5.9-22.8 16.1-28.7l448-256c10.7-6.1 23.9-5.5 34 1.4z" />
                            </svg>
                            <p style={{ fontSize: 14 }}>Gửi Email</p>
                        </div>
                    </div>
                </div>

                <DialogContent className={styles.body}>
                    <StatBox
                        stats={[
                            { value: completed, title: 'Hoàn thành', color: '#28a745' },
                            { value: waiting, title: 'Chờ duyệt', color: '#ffc107' },
                            { value: doing, title: 'Đang làm', color: '#17a2b8' },
                            { value: 5, title: 'Số ngày làm', color: '#a5a5a5' },
                            { value: '35%', title: 'Tiến độ', color: '#2b6d52' }
                        ]}
                    />
                    {taskLoading ? (
                        <p>Đang tải công việc...</p>
                    ) : taskError ? (
                        <p style={{ color: 'red' }}>{taskError}</p>
                    ) : fetchedTasks.length === 0 ? (
                        <p>Không có công việc nào.</p>
                    ) : (
                        fetchedTasks.map((project, i) => (
                            <Accordion key={project.projectName + i} defaultExpanded={i === 0} className={styles.accordion}>
                                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                    <div className={styles.taskHeader}>
                                        <p className="text_3">
                                            {project.projectName.length > 80
                                                ? `${project.projectName.slice(0, 80)}…`
                                                : project.projectName}
                                        </p>
                                        <span className={styles.badge} style={{ background: '#0060c1' }}>Dự án</span>
                                    </div>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <div className={styles.subWrap}>
                                        {project.subtasks?.length ? (
                                            project.subtasks.map(sub => (
                                                <div key={sub.id} className={styles.subItem}>
                                                    <div className={styles.subTop}>
                                                        <strong>{sub.name}</strong>
                                                        {sub.category && <span className={styles.cat}>{sub.category}</span>}
                                                        <span
                                                            className={styles.subBadge}
                                                            style={{
                                                                background:
                                                                    sub.done && sub.checkdone?.at(-1)?.status
                                                                        ? '#28a745'
                                                                        : sub.done
                                                                            ? 'orange'
                                                                            : 'red'
                                                            }}
                                                        >
                                                            {sub.done && sub.checkdone?.at(-1)?.status
                                                                ? 'Hoàn thành'
                                                                : sub.done
                                                                    ? 'Chờ duyệt'
                                                                    : 'Đang thực hiện'}
                                                        </span>
                                                    </div>
                                                    <div className={styles.subMeta}>Ngày bắt đầu: {fmt(sub.start)}</div>
                                                    <div className={styles.subMeta}>Ngày kết thúc: {fmt(sub.end)}</div>
                                                    {sub.link && (
                                                        <div className={styles.subMeta}>
                                                            <Link href={sub.link} target="_blank" className={styles.driveBox}>
                                                                <img
                                                                    src="https://assets.minimals.cc/public/assets/icons/apps/ic-app-drive.svg"
                                                                    alt="drive-icon"
                                                                />
                                                                <span>Tài nguyên công việc</span>
                                                            </Link>
                                                        </div>
                                                    )}
                                                </div>
                                            ))
                                        ) : (
                                            <Typography variant="body2" color="text.secondary">
                                                Không có công việc con
                                            </Typography>
                                        )}
                                    </div>
                                </AccordionDetails>
                            </Accordion>
                        ))
                    )}
                </DialogContent>
            </Dialog>

            <Backdrop open={loading} sx={{ color: '#fff', zIndex: 9999 }}>
                <CircularProgress color="inherit" />
            </Backdrop>

            <Noti open={notiOpen} onClose={() => setNotiOpen(false)} status={notiStatus} mes={notiMes} />
        </>
    );
}

function getReportMonth(date = new Date()) {
    const d = new Date(date);
    const day = d.getDate();
    let month = d.getMonth();
    let year = d.getFullYear();
    if (day < 5) {
        month -= 1;
        if (month < 0) {
            month = 11;
            year -= 1;
        }
    }
    return { year, month: month + 1 };
}

const svgY = (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" width={16} height={16} fill="green">
        <path d="M128 0c17.7 0 32 14.3 32 32v32h128V32c0-17.7 14.3-32 32-32s32 14.3 32 32v32h48c26.5 0 48 21.5 48 48v48H0V112c0-26.5 21.5-48 48-48h48V32c0-17.7 14.3-32 32-32zM0 192h448v272c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V192z" />
    </svg>
);

const svgX = (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" width={16} height={16} fill="#e60a0a">
        <path d="M128 0c17.7 0 32 14.3 32 32v32h128V32c0-17.7 14.3-32 32-32s32 14.3 32 32v32h48c26.5 0 48 21.5 48 48v48H0V112c0-26.5 21.5-48 48-48h48V32c0-17.7 14.3-32 32-32zM0 192h448v272c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V192z" />
    </svg>
);

function StatBox({ stats }) {
    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 12, flexWrap: 'wrap' }}>
            {stats.map((item, idx) => (
                <div
                    key={idx}
                    style={{
                        flex: '1 1 18%',
                        background: item.color || '#0060c1',
                        color: 'white',
                        borderRadius: 8,
                        padding: 16,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: 'rgba(0,0,0,0.1) 0px 4px 12px',
                        minWidth: 150
                    }}
                >
                    <div style={{ fontSize: 28, fontWeight: 'bold', marginBottom: 4 }}>{item.value}</div>
                    <div style={{ fontSize: 14, textAlign: 'center' }}>{item.title}</div>
                </div>
            ))}
        </div>
    );
}
