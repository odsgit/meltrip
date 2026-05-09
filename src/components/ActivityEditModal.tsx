import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { Activity, Category } from '../data/itinerary';
import { CATEGORY_META } from '../data/itinerary';

interface Props {
  activity: Partial<Activity> | null;
  dayNumber: number;
  onSave: (activity: Activity) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

const BLANK: Partial<Activity> = {
  time: '', endTime: '', title: '', subtitle: '',
  description: '', location: '', address: '',
  category: 'visit', cost: '', tips: '',
};

export default function ActivityEditModal({ activity, dayNumber, onSave, onDelete, onClose }: Props) {
  const isNew = !activity?.id;
  const [form, setForm] = useState<Partial<Activity>>({ ...BLANK, ...activity });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setForm({ ...BLANK, ...activity });
    setErrors({});
    setConfirmDelete(false);
  }, [activity]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const set = (field: keyof Activity, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!form.time?.trim())     errs.time = '시작 시간을 입력하세요';
    if (!form.endTime?.trim())  errs.endTime = '종료 시간을 입력하세요';
    if (!form.title?.trim())    errs.title = '제목을 입력하세요';
    if (!form.location?.trim()) errs.location = '장소명을 입력하세요';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSave({
      id: form.id || `d${dayNumber}-${Date.now()}`,
      time: form.time!,
      endTime: form.endTime!,
      title: form.title!,
      subtitle: form.subtitle || '',
      description: form.description || '',
      location: form.location!,
      address: form.address || '',
      category: (form.category as Category) || 'visit',
      cost: form.cost || '',
      tips: form.tips || '',
    });
    onClose();
  };

  const handleDelete = () => {
    if (confirmDelete && form.id) {
      onDelete(form.id);
      onClose();
    } else {
      setConfirmDelete(true);
    }
  };

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>

        <div className="modal-header">
          <h2 className="modal-title">{isNew ? '➕ 새 일정 추가' : '✏️ 일정 수정'}</h2>
          <button className="modal-close-btn" onClick={onClose} aria-label="닫기">✕</button>
        </div>

        <div className="modal-body">
          <div className="form-row-3">
            <div className="form-group">
              <label>시작 시간 *</label>
              <input
                type="text" value={form.time || ''}
                onChange={e => set('time', e.target.value)}
                placeholder="09:00"
                className={errors.time ? 'input-error' : ''}
              />
              {errors.time && <span className="field-error">{errors.time}</span>}
            </div>
            <div className="form-group">
              <label>종료 시간 *</label>
              <input
                type="text" value={form.endTime || ''}
                onChange={e => set('endTime', e.target.value)}
                placeholder="10:00"
                className={errors.endTime ? 'input-error' : ''}
              />
              {errors.endTime && <span className="field-error">{errors.endTime}</span>}
            </div>
            <div className="form-group">
              <label>카테고리</label>
              <select value={form.category || 'visit'} onChange={e => set('category', e.target.value)}>
                {(Object.entries(CATEGORY_META) as [Category, typeof CATEGORY_META[Category]][]).map(([key, meta]) => (
                  <option key={key} value={key}>{meta.emoji} {meta.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>제목 *</label>
            <input
              type="text" value={form.title || ''}
              onChange={e => set('title', e.target.value)}
              placeholder="일정 제목"
              className={errors.title ? 'input-error' : ''}
            />
            {errors.title && <span className="field-error">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label>부제목</label>
            <input
              type="text" value={form.subtitle || ''}
              onChange={e => set('subtitle', e.target.value)}
              placeholder="간단한 설명 (선택)"
            />
          </div>

          <div className="form-group">
            <label>상세 설명</label>
            <textarea
              value={form.description || ''}
              onChange={e => set('description', e.target.value)}
              placeholder="일정에 대한 자세한 설명"
              rows={4}
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label>장소명 *</label>
              <input
                type="text" value={form.location || ''}
                onChange={e => set('location', e.target.value)}
                placeholder="예: Federation Square"
                className={errors.location ? 'input-error' : ''}
              />
              {errors.location && <span className="field-error">{errors.location}</span>}
            </div>
            <div className="form-group">
              <label>주소</label>
              <input
                type="text" value={form.address || ''}
                onChange={e => set('address', e.target.value)}
                placeholder="예: Melbourne VIC 3000"
              />
            </div>
          </div>

          <div className="form-group">
            <label>비용</label>
            <input
              type="text" value={form.cost || ''}
              onChange={e => set('cost', e.target.value)}
              placeholder="예: AUD 25 / 무료"
            />
          </div>

          <div className="form-group">
            <label>팁 / 주의사항</label>
            <textarea
              value={form.tips || ''}
              onChange={e => set('tips', e.target.value)}
              placeholder="유용한 팁이나 주의사항"
              rows={3}
            />
          </div>
        </div>

        <div className="modal-footer">
          <div className="modal-footer-left">
            {!isNew && (
              confirmDelete ? (
                <div className="confirm-delete-row">
                  <span>정말 삭제할까요?</span>
                  <button className="btn-danger-sm" onClick={handleDelete}>예, 삭제</button>
                  <button className="btn-ghost-sm" onClick={() => setConfirmDelete(false)}>아니오</button>
                </div>
              ) : (
                <button className="btn-delete" onClick={handleDelete}>🗑️ 삭제</button>
              )
            )}
          </div>
          <div className="modal-footer-right">
            <button className="btn-secondary" onClick={onClose}>취소</button>
            <button className="btn-primary" onClick={handleSave}>저장</button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
