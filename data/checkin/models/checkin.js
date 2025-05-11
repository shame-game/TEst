import mongoose from 'mongoose';
import { getDb } from '@/data/connectDB';      // hàm mở connection ‘checkin’

const checkInSchema = new mongoose.Schema(
    {
        qrCodeId: String,
        locationId: String,
        userId: String,
        firstName: String,
        lastName: String,
        phone: String,
        email: String,
        date: String,   // dd/MM/yyyy
        shift: String,   // morning | afternoon | fulltime
        checkedInAt: Date,
        checkedOutAt: Date,
        photos: [String],
        isLate: Boolean,
        location: Object,
        userAgent: String,
        ipAddress: String,
        note: String,
        expiredAt: Date,
        submitKey: String,
        isSubmitted: Boolean,
        isBooking: Boolean,
    },
    { timestamps: true, versionKey: false }
);

let CheckinModel;   // cache để Hot‑Reload không biên dịch lại schema

/**
 * Lấy (hoặc khởi tạo) model Checkin gắn với
 * connection “checkin” => mongodb://192.168.1.55:27017/checkin_service
 * @returns {Promise<mongoose.Model>}
 */
export async function getCheckinModel() {
    if (CheckinModel) return CheckinModel;                // đã có -> dùng lại

    const conn = await getDb('checkin');                  // mở / tái‑dùng connection
    CheckinModel =
        conn.models.Checkin || conn.model('Checkin', checkInSchema);

    return CheckinModel;
}

export default getCheckinModel;