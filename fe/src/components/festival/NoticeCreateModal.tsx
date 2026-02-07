'use client';

import { useState, useEffect } from 'react';
import { X, Eye, EyeOff, Send, ChevronLeft } from 'lucide-react';
import { NOTICE_TYPES, NoticeTypeConfig } from '@/types/notice';

interface NoticeCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (title: string, content: string, isActive: boolean) => Promise<void>;
  isLoading?: boolean;
}

export default function NoticeCreateModal({
  isOpen,
  onClose,
  onSubmit,
  isLoading = false,
}: NoticeCreateModalProps) {
  const [step, setStep] = useState<'select' | 'form'>('select');
  const [selectedType, setSelectedType] = useState<NoticeTypeConfig | null>(null);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [isActive, setIsActive] = useState(true);
  const [showPreview, setShowPreview] = useState(false);

  // 모달이 열릴 때 초기화
  useEffect(() => {
    if (isOpen) {
      setStep('select');
      setSelectedType(null);
      setFieldValues({});
      setIsActive(true);
      setShowPreview(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTypeSelect = (typeConfig: NoticeTypeConfig) => {
    setSelectedType(typeConfig);
    setFieldValues({});
    setStep('form');
  };

  const handleFieldChange = (key: string, value: string) => {
    setFieldValues((prev) => ({ ...prev, [key]: value }));
  };

  const getGeneratedTitle = (): string => {
    if (!selectedType) return '';
    return selectedType.titleTemplate;
  };

  const getGeneratedContent = (): string => {
    if (!selectedType) return '';
    return selectedType.generateContent(fieldValues);
  };

  const isFormValid = (): boolean => {
    if (!selectedType) return false;
    return selectedType.fields
      .filter((f) => f.required)
      .every((f) => fieldValues[f.key]?.trim());
  };

  const handleSubmit = async () => {
    if (!isFormValid()) {
      alert('필수 항목을 모두 입력해주세요.');
      return;
    }

    const title = getGeneratedTitle();
    const content = getGeneratedContent();

    await onSubmit(title, content, isActive);
    onClose();
  };

  const handleBack = () => {
    setStep('select');
    setSelectedType(null);
    setFieldValues({});
    setShowPreview(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full sm:max-w-lg sm:rounded-xl shadow-xl overflow-hidden animate-in slide-in-from-bottom sm:slide-in-from-bottom-0 sm:fade-in sm:zoom-in duration-200 max-h-[90vh] flex flex-col rounded-t-2xl">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-100 bg-white shrink-0">
          <div className="flex items-center gap-2">
            {step === 'form' && (
              <button
                onClick={handleBack}
                className="p-1 -ml-1 text-gray-400 hover:text-gray-600 sm:hidden"
              >
                <ChevronLeft size={20} />
              </button>
            )}
            <h2 className="text-lg font-bold text-gray-900">
              {step === 'select' ? '공지 유형 선택' : selectedType?.label}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* 컨텐츠 */}
        <div className="flex-1 overflow-y-auto">
          {step === 'select' ? (
            // 타입 선택 화면
            <div className="p-4 sm:p-6 grid grid-cols-2 gap-3">
              {NOTICE_TYPES.map((typeConfig) => (
                <button
                  key={typeConfig.type}
                  onClick={() => handleTypeSelect(typeConfig)}
                  className="flex flex-col items-center justify-center p-4 sm:p-6 rounded-xl border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all group"
                >
                  <span className="text-3xl sm:text-4xl mb-2">{typeConfig.icon}</span>
                  <span className="text-sm sm:text-base font-semibold text-gray-700 group-hover:text-gray-900">
                    {typeConfig.label}
                  </span>
                  <div
                    className="w-8 h-1 rounded-full mt-2"
                    style={{ backgroundColor: typeConfig.color }}
                  />
                </button>
              ))}
            </div>
          ) : (
            // 입력 폼 화면
            <div className="p-4 sm:p-6 space-y-4">
              {/* 데스크톱 뒤로가기 */}
              <button
                onClick={handleBack}
                className="hidden sm:flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors -mt-2 mb-2"
              >
                <ChevronLeft size={16} />
                유형 다시 선택
              </button>

              {/* 타입 배지 */}
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xl">{selectedType?.icon}</span>
                <span
                  className="px-2 py-0.5 text-xs font-semibold rounded-full text-white"
                  style={{ backgroundColor: selectedType?.color }}
                >
                  {selectedType?.label}
                </span>
              </div>

              {/* 입력 필드들 */}
              {selectedType?.fields.map((field) => (
                <div key={field.key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {field.label}
                    {field.required && <span className="text-red-500 ml-0.5">*</span>}
                  </label>
                  {field.inputType === 'select' && field.options ? (
                    <select
                      value={fieldValues[field.key] || ''}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-base bg-white"
                    >
                      <option value="">{field.placeholder}</option>
                      {field.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : field.key === 'content' ? (
                    <textarea
                      value={fieldValues[field.key] || ''}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none h-24 text-base"
                      placeholder={field.placeholder}
                    />
                  ) : (
                    <input
                      type={field.inputType === 'number' ? 'number' : 'text'}
                      value={fieldValues[field.key] || ''}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-base"
                      placeholder={field.placeholder}
                    />
                  )}
                </div>
              ))}

              {/* 즉시 활성화 토글 */}
              <div className="pt-2">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                  />
                  <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500" />
                  <span className="ml-3 text-sm font-medium text-gray-700">즉시 활성화</span>
                </label>
              </div>

              {/* 미리보기 토글 */}
              <div className="pt-2">
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
                  {showPreview ? '미리보기 닫기' : '미리보기'}
                </button>
              </div>

              {/* 미리보기 영역 */}
              {showPreview && (
                <div className="mt-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="text-xs text-gray-500 mb-2">미리보기</div>
                  <div className="text-sm font-bold text-gray-900 mb-2">{getGeneratedTitle()}</div>
                  <div className="text-sm text-gray-700 whitespace-pre-wrap">
                    {getGeneratedContent()}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 푸터 - 폼 화면에서만 표시 */}
        {step === 'form' && (
          <div className="px-4 sm:px-6 py-4 bg-gray-50 flex justify-end gap-2 border-t border-gray-100 shrink-0">
            <button
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-200 transition-colors"
            >
              취소
            </button>
            <button
              onClick={handleSubmit}
              disabled={isLoading || !isFormValid()}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send size={16} />
              {isLoading ? '등록 중...' : '공지 등록'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
