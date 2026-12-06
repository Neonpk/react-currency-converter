import Select, { type GroupBase, type Props } from 'react-select';

// Возвращаем пропсам их реальную необязательность
export type CustomSelectProps<
  Option = unknown,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>
> = Omit<
  Props<Option, IsMulti, Group>,
  'inputValue' | 'onInputChange' | 'onMenuOpen' | 'onMenuClose'
> &
  Partial<
    Pick<
      Props<Option, IsMulti, Group>,
      'inputValue' | 'onInputChange' | 'onMenuOpen' | 'onMenuClose'
    >
  >;

export function CustomSelect<
  Option = unknown,
  IsMulti extends boolean = false,
  Group extends GroupBase<Option> = GroupBase<Option>
>(props: CustomSelectProps<Option, IsMulti, Group>) {
  return <Select {...props} />;
}
