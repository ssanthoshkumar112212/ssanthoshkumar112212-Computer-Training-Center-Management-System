package com.example.training_center.service.impl;

import com.example.training_center.entity.TrainingProgram;
import com.example.training_center.repository.TrainingProgramRepository;
import com.example.training_center.service.TrainingProgramService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
@Transactional
public class TrainingProgramServiceImpl implements TrainingProgramService {

    private final TrainingProgramRepository trainingProgramRepository;

    public TrainingProgramServiceImpl(TrainingProgramRepository trainingProgramRepository) {
        this.trainingProgramRepository = trainingProgramRepository;
    }

    @Override
    public TrainingProgram create(TrainingProgram program) {
        ensureUnique(program, null);
        program.setProgramId(null);
        return trainingProgramRepository.save(program);
    }

    @Override
    @Transactional(readOnly = true)
    public List<TrainingProgram> findAll() {
        return trainingProgramRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public TrainingProgram findById(Long id) {
        return getRequiredProgram(id);
    }

    @Override
    public TrainingProgram update(Long id, TrainingProgram program) {
        TrainingProgram existingProgram = getRequiredProgram(id);
        ensureUnique(program, id);

        existingProgram.setProgramName(program.getProgramName());
        existingProgram.setTechnology(program.getTechnology());
        existingProgram.setCourseLevel(program.getCourseLevel());
        existingProgram.setDurationWeeks(program.getDurationWeeks());
        existingProgram.setTotalHours(program.getTotalHours());
        existingProgram.setCourseFee(program.getCourseFee());
        existingProgram.setTrainerName(program.getTrainerName());
        existingProgram.setProgramStatus(program.getProgramStatus());

        return trainingProgramRepository.save(existingProgram);
    }

    @Override
    public void delete(Long id) {
        TrainingProgram program = getRequiredProgram(id);
        trainingProgramRepository.delete(program);
    }

    private TrainingProgram getRequiredProgram(Long id) {
        return trainingProgramRepository.findById(id)
                .orElseThrow(() -> new ProgramNotFoundException(id));
    }

    private void ensureUnique(TrainingProgram program, Long excludedId) {
        boolean duplicateExists = trainingProgramRepository
                .findAllByProgramNameIgnoreCaseAndTechnologyIgnoreCase(
                        program.getProgramName(), program.getTechnology())
                .stream()
                .anyMatch(existing -> !Objects.equals(existing.getProgramId(), excludedId));

        if (duplicateExists) {
            throw new DuplicateProgramException(program.getProgramName(), program.getTechnology());
        }
    }
}
