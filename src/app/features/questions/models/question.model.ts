export interface Question {
  id: string;
  disciplineId: string;
  contentId: string;
  topicId: string;
  tags: string[];
  statement: string;
  alternatives: string[];
  correctIndex: number;
}
