import { Category } from '../models/Category';
import dbConnect from '../db';
import { ICategoryRepository } from './interfaces';

export class CategoryRepository implements ICategoryRepository {
  async findAll() {
    await dbConnect();
    return Category.find({})
      .select('_id name description isDeleted')
      .lean();
  }

  async findById(id: string) {
    await dbConnect();
    return Category.findById(id)
      .select('_id name description isDeleted')
      .lean();
  }

  async create(categoryData: any) {
    await dbConnect();
    const category = new Category(categoryData);
    return category.save();
  }

  async update(id: string, updateData: any) {
    await dbConnect();
    console.log('CategoryRepository.update called with:', { id, updateData });
    const result = await Category.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );
    console.log('CategoryRepository.update result:', result);
    return result;
  }

  async delete(id: string) {
    await dbConnect();
    return Category.findByIdAndDelete(id);
  }

  async findActive() {
    await dbConnect();
    return Category.find({ isDeleted: false });
  }
} 