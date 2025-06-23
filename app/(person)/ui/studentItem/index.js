import React from 'react';
import { Avatar, Box, Tooltip } from '@mui/material';
import Personnal_Update_User from '../update'; // Giả định các file này tồn tại
import ReportPopup from '@/components/(big)/task/report/repo'; // Giả định các file này tồn tại
import { Role_user } from '@/data/datal'; // Giả định các file này tồn tại
import styles from './index.module.css'; // Import CSS module
import Page_Bell from '../bell';

const StudentRow = React.memo(function StudentRow({ data }) {
    const data_role = Role_user();
    const user_role = data_role.find((t) => t.value == data.roles[1])?.label || 'Không xác định';

    return (
        <div className={styles.studentRow}>
            {/* Column Avatar */}
            <div className={`${styles.column} ${styles.colAvatar}`}>
                <Avatar src={data.Avt} />
            </div>

            {/* Column Name */}
            <p className={`${styles.column} ${styles.colName} text_3_m`}>
                {data.lastName} {data.firstName}
            </p>

            {/* Column Phone */}
            <p className={`${styles.column} ${styles.colPhone} text_3_m`}>
                {data.phone || 'Trống'}
            </p>

            {/* Column Email */}
            <p className={`${styles.column} ${styles.colEmail} text_3_m`}>
                {data.email || 'Trống'}
            </p>

            {/* Column Point */}
            <p className={`${styles.column} ${styles.colPoint} text_3_m`}>
                {data.Point || 0} Điểm
            </p>

            {/* Column Role */}
            <p className={`${styles.column} ${styles.colRole} text_3_m`}>
                {user_role}
            </p>

            {/* Column Actions */}
            <Box className={`${styles.column} ${styles.colAction} ${styles.actionContainer}`}>
                <Tooltip title="Thông báo ngày">
                    <div className={styles.iconButton} >
                        <Page_Bell datax={data} />
                    </div>
                </Tooltip>
                <Tooltip title="Chỉnh sửa quyền">
                    <div className={styles.iconButton}>
                        <Personnal_Update_User data={data} />
                    </div>
                </Tooltip>
                <Tooltip title="Báo cáo tháng">
                    <div className={styles.iconButton}>
                        <ReportPopup status={data.sendEmail} user={data} />
                    </div>
                </Tooltip>
            </Box>
        </div>
    );
});

export default StudentRow;