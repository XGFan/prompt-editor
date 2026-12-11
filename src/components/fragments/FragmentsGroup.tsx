import React, { useState, useRef, useEffect, forwardRef } from 'react';
import { useAppStoreSelector } from '../../store/hooks';
import type { PromptGroup, PromptItem } from '../../domain/types';
import { SortableFragmentItem } from './SortableFragmentItem';
import { IconButton } from '../ui/Button';
import { useToast } from '../ui/Toast';
import { Input } from '../ui/Input';
import { ChevronRight, Plus, MoreHorizontal, Trash2, Edit2, GripVertical } from 'lucide-react';
import { cn } from '../ui/Button';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface FragmentsGroupProps {
  group: PromptGroup;
  prompts: PromptItem[];
  readOnly?: boolean;
  dragHandle?: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
  isOverlay?: boolean;
}

export const FragmentsGroup = forwardRef<HTMLDivElement, FragmentsGroupProps>(({ group, prompts, readOnly = false, dragHandle, style, className, isOverlay }, ref) => {
  const { 
    toggleGroupCollapsed, 
    createPrompt, 
    deleteGroup, 
    renameGroup 
  } = useAppStoreSelector((s) => s);
  const { showToast } = useToast();

  const [menuOpen, setMenuOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(group.name);
  
  const menuRef = useRef<HTMLDivElement>(null);
  const deleteTimeoutRef = useRef<number>();
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    isOver,
  } = useSortable({
    id: group.id,
    data: {
      type: 'GROUP',
      group,
    },
    disabled: Boolean(isOverlay || readOnly)
  });

  const combinedRef = (node: HTMLDivElement | null) => {
    setNodeRef(node);
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  const sortableStyle: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
    zIndex: isDragging ? 999 : 'auto',
    ...style
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (deleteTimeoutRef.current) clearTimeout(deleteTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (isRenaming && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isRenaming]);

  const handleCreatePrompt = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (readOnly) return;
    createPrompt({ area: 'fragments', groupId: group.id, content: '' });
    if (group.collapsed) {
      toggleGroupCollapsed({ area: 'fragments', groupId: group.id });
    }
  };

  const handleDeleteGroup = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (readOnly) return;
    if (deleteConfirm) {
      deleteGroup({ area: 'fragments', groupId: group.id });
      setDeleteConfirm(false);
      setMenuOpen(false);
    } else {
      setDeleteConfirm(true);
      deleteTimeoutRef.current = window.setTimeout(() => {
        setDeleteConfirm(false);
      }, 3000);
    }
  };

  const handleRenameSave = async () => {
    if (readOnly) return;
    const trimmed = renameValue.trim();
    setIsRenaming(false);
    setMenuOpen(false);
    if (trimmed && trimmed !== group.name) {
      try {
        await renameGroup({ area: 'fragments', groupId: group.id, name: trimmed });
      } catch (error) {
        setRenameValue(group.name);
        showToast('重命名失败 (名称重复?)', 'error');
      }
    }
  };

  const handleRenameCancel = () => {
    setRenameValue(group.name);
    setIsRenaming(false);
    setMenuOpen(false);
  };

  const handleRenameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleRenameSave();
    } else if (e.key === 'Escape') {
      handleRenameCancel();
    }
  };

  return (
    <div 
      ref={combinedRef}
      style={sortableStyle}
      className={cn(
        "flex flex-col border-b border-joy-border last:border-0 transition-colors bg-joy-bg",
        isOver && !isDragging ? "bg-joy-accent-soft" : "",
        className
      )}
      data-testid={`fragments-group-${group.name}`}
    >
      <div 
        className="group flex items-center h-(--joy-row) px-2 hover:bg-joy-hover select-none"
      >
        {dragHandle ? dragHandle : (
          <div 
            {...attributes} 
            {...listeners} 
            className="p-1 rounded-sm cursor-grab active:cursor-grabbing hover:bg-joy-selected mr-1 text-joy-faint"
            data-testid={`fragments-group-drag-handle-${group.id}`}
          >
            <GripVertical className="w-3.5 h-3.5" />
          </div>
        )}

        <div 
          role="button"
          tabIndex={0}
          className="flex-1 flex items-center gap-1 min-w-0 h-full cursor-pointer focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-joy-focus rounded-sm px-1"
          onClick={() => !isRenaming && toggleGroupCollapsed({ area: 'fragments', groupId: group.id })}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !isRenaming) {
              e.preventDefault();
              toggleGroupCollapsed({ area: 'fragments', groupId: group.id });
            }
          }}
          aria-expanded={!group.collapsed}
        >
          <div className="w-5 flex items-center justify-center text-joy-muted">
            <ChevronRight 
              className={cn(
                "w-4 h-4 transition-transform duration-(--joy-duration)", 
                !group.collapsed && "rotate-90"
              )} 
            />
          </div>

          <div className="flex-1 flex items-center gap-2 min-w-0">
            {isRenaming ? (
              <div 
                className="flex items-center gap-1 flex-1" 
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
                role="none"
              >
                <Input
                  ref={inputRef}
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  onKeyDown={handleRenameKeyDown}
                  onBlur={handleRenameSave}
                  className="flex-1 h-(--joy-control-sm) px-1"
                  aria-label="重命名分组"
                />
              </div>
            ) : (
              <>
                <span className="text-sm font-medium text-joy-fg-secondary truncate">
                  {group.name}
                </span>
                <span className="text-xs text-joy-muted tabular-nums">
                  {prompts.length}
                </span>
              </>
            )}
          </div>
        </div>

        {!readOnly && (
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity focus-within:opacity-100">
            {!isRenaming && (
              <>
                <IconButton 
                  size="sm" 
                  onClick={handleCreatePrompt}
                  title="添加提示词"
                >
                  <Plus className="w-4 h-4" />
                </IconButton>
                
                <div className="relative" ref={menuRef}>
                  <IconButton 
                    size="sm" 
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(!menuOpen);
                      setDeleteConfirm(false);
                    }}
                    title="菜单"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </IconButton>

                  {menuOpen && (
                    <div className="absolute right-0 top-full mt-1 w-32 bg-joy-surface rounded-lg shadow-md p-1 z-10">
                      <button
                        type="button"
                        className="w-full h-(--joy-row) rounded-sm text-left px-2 text-sm text-joy-fg hover:bg-joy-hover flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-joy-focus"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsRenaming(true);
                          setMenuOpen(false);
                        }}
                      >
                        <Edit2 className="w-3 h-3" />
                        重命名
                      </button>
                      
                      <button
                        type="button"
                        className={cn(
                          "w-full h-(--joy-row) rounded-sm text-left px-2 text-sm flex items-center gap-2 transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-joy-focus",
                          deleteConfirm 
                            ? "bg-joy-err-fill text-joy-on-err hover:opacity-90" 
                            : "text-joy-err-text hover:bg-joy-err-soft"
                        )}
                        onClick={handleDeleteGroup}
                      >
                        {deleteConfirm ? (
                          <span className="font-medium whitespace-nowrap">
                            确认
                          </span>
                        ) : (
                          <>
                            <Trash2 className="w-3.5 h-3.5" />
                            删除
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {!group.collapsed && (
        <div className="flex flex-col gap-0.5 px-2 pb-2 min-h-[4px]">
          <SortableContext items={prompts.map(p => p.id)} strategy={verticalListSortingStrategy}>
            {prompts.map(prompt => (
              <SortableFragmentItem 
                key={prompt.id} 
                prompt={prompt} 
                groupId={group.id}
                readOnly={readOnly}
              />
            ))}
          </SortableContext>
          {prompts.length === 0 && (
             <div className="py-2 text-center text-xs text-joy-muted italic">
               暂无提示词{!readOnly && '，点分组右侧 + 添加'}
             </div>
          )}
        </div>
      )}
    </div>
  );
});

FragmentsGroup.displayName = 'FragmentsGroup';
