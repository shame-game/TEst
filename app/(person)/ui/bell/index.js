'use client'

import React, { useState, useEffect } from 'react';
import styles from './index.module.css';

const formatDateTime = (isoString) => {
    if (!isoString) return null;
    const date = new Date(isoString);
    return date.toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
};

const ScheduleDisplay = ({ lichHoc }) => {
    if (!lichHoc || lichHoc.length === 0) {
        return (
            <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Lịch học</h3>
                <p>Hôm nay không có lịch học nào.</p>
            </div>
        );
    }
    const title = lichHoc[0];
    const scheduleItems = lichHoc.slice(1);
    return (
        <div className={styles.section}>
            <h3 className={styles.sectionTitle}>{title}</h3>
            <ul className={styles.scheduleList}>
                {scheduleItems.map((item, index) => (
                    <li key={index} className={styles.scheduleItem}>
                        {item.startsWith('* ') ? item.substring(2) : item}
                    </li>
                ))}
            </ul>
        </div>
    );
};

const CheckinStatusDisplay = ({ checkin }) => {
    if (!checkin) {
        return (
            <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Trạng thái đi làm</h3>
                <p>Không có dữ liệu check-in cho hôm nay.</p>
            </div>
        );
    }

    const formattedCheckIn = formatDateTime(checkin.checkedInAt);
    const formattedCheckOut = formatDateTime(checkin.checkedOutAt);

    let lateStatusText;
    let lateStatusClass;

    if (checkin.isLate === null || checkin.isLate === undefined) {
        lateStatusText = 'Chưa điểm danh';
        lateStatusClass = styles.statusGray;
    } else if (checkin.isLate === true) {
        lateStatusText = 'Đi trễ';
        lateStatusClass = styles.statusRed;
    } else {
        lateStatusText = 'Đúng giờ';
        lateStatusClass = styles.statusGreen;
    }

    return (
        <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Trạng thái đi làm</h3>
            <div className={styles.statusGrid}>
                <div className={styles.statusItem}>
                    <span className={styles.statusLabel}>Booking:</span>
                    <span className={`${styles.statusValue} ${checkin.isBooking ? styles.statusBlue : ''}`}>
                        {checkin.isBooking ? 'Có booking' : 'Không có booking'}
                    </span>
                </div>
                <div className={styles.statusItem}>
                    <span className={styles.statusLabel}>Check-in:</span>
                    <span className={`${styles.statusValue} ${formattedCheckIn ? styles.statusGreen : ''}`}>
                        {formattedCheckIn || 'Chưa check-in'}
                    </span>
                </div>
                <div className={styles.statusItem}>
                    <span className={styles.statusLabel}>Check-out:</span>
                    <span className={`${styles.statusValue} ${formattedCheckOut ? styles.statusGreen : ''}`}>
                        {formattedCheckOut || 'Chưa check-out'}
                    </span>
                </div>
                <div className={styles.statusItem}>
                    <span className={styles.statusLabel}>Trạng thái đi trễ:</span>
                    <span className={`${styles.statusValue} ${lateStatusClass}`}>
                        {lateStatusText}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default function Page_Bell({ datax }) {
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const [data, setData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [studentId, setStudentId] = useState('');
    const [isUpdating, setIsUpdating] = useState(false);
    const [updateMessage, setUpdateMessage] = useState('');
    const [notificationEnabled, setNotificationEnabled] = useState(datax?.bell || false);
    const [isTogglingNotification, setIsTogglingNotification] = useState(false);
    const [notificationMessage, setNotificationMessage] = useState('');

    useEffect(() => {
        if (updateMessage) {
            const timer = setTimeout(() => setUpdateMessage(''), 3000);
            return () => clearTimeout(timer);
        }
    }, [updateMessage]);

    useEffect(() => {
        if (notificationMessage) {
            const timer = setTimeout(() => setNotificationMessage(''), 3000);
            return () => clearTimeout(timer);
        }
    }, [notificationMessage]);

    const openPopup = () => {
        setIsPopupOpen(true);
        setNotificationEnabled(datax?.bell || false);
    };

    const closePopup = () => setIsPopupOpen(false);

    const handlePopupContentClick = (e) => e.stopPropagation();

    useEffect(() => {
        if (isPopupOpen) {
            const fetchData = async () => {
                setIsLoading(true);
                setError(null);
                setData(null);
                try {
                    const response = await fetch(`https://api-checkin-one.vercel.app/api/full_today`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json',
                        },
                        body: JSON.stringify({ email: datax.email }),
                    });
                    if (!response.ok) {
                        const errorData = await response.json();
                        throw new Error(errorData.m || `Lỗi HTTP: ${response.status}`);
                    }
                    const result = await response.json();
                    if (result.x !== 0) {
                        setError(result.m);
                    } else {
                        setData(result.data);
                        setStudentId(result.data?.user?.studentId || '');
                    }
                } catch (err) {
                    setError(err.message);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchData();
        }
    }, [isPopupOpen, datax.email]);

    const handleStudentIdChange = (e) => {
        const value = e.target.value;
        if (/^[a-zA-Z0-9]*$/.test(value) && value.length <= 9) {
            setStudentId(value);
        }
    };

    const handleUpdateStudentId = async () => {
        if (studentId.length !== 9) {
            setUpdateMessage('Lỗi: MSSV phải có đúng 9 ký tự.');
            return;
        }
        setIsUpdating(true);
        setUpdateMessage('');
        try {
            const response = await fetch(`https://api-checkin-one.vercel.app/api/user`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: datax.email,
                    studentId: studentId,
                }),
            });
            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.m || 'Cập nhật thất bại.');
            }
            setUpdateMessage('Cập nhật MSSV thành công!');
        } catch (err) {
            setUpdateMessage(`Lỗi: ${err.message}`);
        } finally {
            setIsUpdating(false);
        }
    };

    const handleToggleNotification = async () => {
        setIsTogglingNotification(true);
        setNotificationMessage('');
        const newBellState = !notificationEnabled;
        try {
            const response = await fetch(`https://api-checkin-one.vercel.app/api/user`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: datax.email,
                    bell: newBellState,
                }),
            });
            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.m || 'Cập nhật trạng thái thông báo thất bại.');
            }
            setNotificationEnabled(newBellState);
            setNotificationMessage('Cập nhật thành công!');
            datax.bell = newBellState;
        } catch (err) {
            setNotificationMessage(`Lỗi: ${err.message}`);
        } finally {
            setIsTogglingNotification(false);
        }
    };

    const messageStyle = (message) => ({
        textAlign: 'start',
        marginTop: '4px',
        fontSize: '14px',
        width: '100%',
        padding: 8,
        borderRadius: 5,
        color: message.startsWith('Lỗi') ? 'red' : 'green',
        border: `thin solid ${message.startsWith('Lỗi') ? 'red' : 'green'}`,
    });

    return (
        <>
            <div className={styles.wrapicon} onClick={openPopup} style={{ cursor: 'pointer' }}>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" width={18} height={18} fill={!notificationEnabled ? '#d9534f' : '#5cb85c'}>
                    <path d="M224 0c-17.7 0-32 14.3-32 32l0 19.2C119 66 64 130.6 64 208l0 18.8c0 47-17.3 92.4-48.5 127.6l-7.4 8.3c-8.4 9.4-10.4 22.9-5.3 34.4S19.4 416 32 416l384 0c12.6 0 24-7.4 29.2-18.9s3.1-25-5.3-34.4l-7.4-8.3C401.3 319.2 384 273.9 384 226.8l0-18.8c0-77.4-55-142-128-156.8L256 32c0-17.7-14.3-32-32-32zm45.3 493.3c12-12 18.7-28.3 18.7-45.3l-64 0-64 0c0 17 6.7 33.3 18.7 45.3s28.3 18.7 45.3 18.7s33.3-6.7 45.3-18.7z" />
                </svg>
            </div>

            {isPopupOpen && (
                <div className={styles.popupOverlay} onClick={closePopup}>
                    <div className={styles.popupContent} onClick={handlePopupContentClick}>
                        <div className={styles.popupHeader}>
                            <p className='text_3'>Thông báo hôm nay</p>
                            <button className={styles.closeButton} onClick={closePopup}>×</button>
                        </div>
                        <div className={styles.popupBody}>
                            {isLoading && <p>Đang tải dữ liệu...</p>}
                            {error && <p className={styles.errorMessage}>Lỗi: {error}</p>}
                            {data && (
                                <>
                                    <ScheduleDisplay lichHoc={data.lichHoc} />
                                    <CheckinStatusDisplay checkin={data.checkin} />
                                </>
                            )}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                <div
                                    className={`btn ${isTogglingNotification ? 'disabled' : ''}`}
                                    style={{
                                        cursor: isTogglingNotification ? 'not-allowed' : 'pointer',
                                        backgroundColor: notificationEnabled ? '#d9534f' : '#5cb85c',
                                        borderColor: notificationEnabled ? '#d43f3a' : '#4cae4c',
                                    }}
                                    onClick={isTogglingNotification ? null : handleToggleNotification}
                                >
                                    <p className='text_4_m' style={{ color: 'white' }}>
                                        {isTogglingNotification
                                            ? 'Đang xử lý...'
                                            : notificationEnabled
                                                ? 'Tắt thông báo'
                                                : 'Bật thông báo'}
                                    </p>
                                </div>
                                <div style={{ display: 'flex', flex: 1 }}>
                                    <input
                                        className='input'
                                        placeholder='Nhập MSSV'
                                        type='text'
                                        value={studentId}
                                        onChange={handleStudentIdChange}
                                        disabled={isLoading}
                                        style={{ flex: 1, borderRadius: '5px 0 0 5px' }} />
                                    <div
                                        className={`btn ${isUpdating ? 'disabled' : ''}`}
                                        style={{
                                            borderRadius: '0 5px 5px 0',
                                            cursor: isUpdating ? 'not-allowed' : 'pointer',
                                            background: '#0060c1',
                                            borderColor: '#0060c1'
                                        }}
                                        onClick={isUpdating ? null : handleUpdateStudentId}
                                    >
                                        <p className='text_4_m' style={{ color: 'white' }}>
                                            {isUpdating ? 'Đang...' : 'Cập nhật'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {notificationMessage && <div style={messageStyle(notificationMessage)}>{notificationMessage}</div>}
                            {updateMessage && <div style={messageStyle(updateMessage)}>{updateMessage}</div>}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}