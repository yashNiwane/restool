export type CanvasSectionType =
  | 'summary'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'education'
  | 'custom'
  | 'imageRow';

export interface CanvasSection {
  id: string;
  type: CanvasSectionType;
  title?: string;
  content?: string;
  showTitle?: boolean;
  columns?: number;
  columnSpan?: 'none' | 'all';
  align?: 'left' | 'center' | 'right';
  backgroundColor?: string;
  borderColor?: string;
  borderStyle?: 'solid' | 'dashed' | 'none';
  borderWidth?: string;
  padding?: string;
  radius?: number;
  listStyle?: 'disc' | 'circle' | 'square' | 'none';
  listPosition?: 'inside' | 'outside';
  imageHeight?: number;
  imageRadius?: number;
  imageColumns?: number;
  imageFit?: 'cover' | 'contain';
}

export interface CanvasStyle {
  accentColor: string;
  textColor: string;
  headingColor: string;
  mutedColor: string;
  backgroundColor: string;
  borderColor: string;
  baseFontSize: number;
  headingScale: number;
  lineHeight: number;
  paragraphSpacing: number;
  sectionSpacing: number;
  columnGap: number;
  fontFamily: string;
  headingFontFamily: string;
  headingTransform: 'none' | 'uppercase' | 'capitalize';
  headingLetterSpacing: number;
  bodyLetterSpacing: number;
  layout: 'single' | 'two-column';
  page: {
    maxWidth: string;
    minHeight: string;
    padding: string;
  };
  showHeaderDivider: boolean;
  headerDividerStyle: 'solid' | 'dashed' | 'none';
  headerDividerWidth: string;
  headerDividerColor: string;
  headerAlign: 'left' | 'center' | 'right';
  contactStyle: 'inline' | 'stacked';
  cardShadow: boolean;
  radius: number;
}

export interface CanvasConfig {
  sections: CanvasSection[];
  style: CanvasStyle;
}
