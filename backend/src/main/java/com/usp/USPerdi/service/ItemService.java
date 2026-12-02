package com.usp.USPerdi.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.usp.USPerdi.dto.ItemCadastrarNovoDTO;
import com.usp.USPerdi.dto.ItemExistenteAtualizarDTO;
import com.usp.USPerdi.dto.ItemResponseDTO;
import com.usp.USPerdi.exception.AcessoNegadoException;
import com.usp.USPerdi.exception.RecursoNaoEncontradoException;
import com.usp.USPerdi.exception.RegraDeNegocioException;
import com.usp.USPerdi.model.Campus;
import com.usp.USPerdi.model.Item;
import com.usp.USPerdi.model.StatusItem;
import com.usp.USPerdi.model.Usuario;
import com.usp.USPerdi.repository.ItemRepository;

import jakarta.transaction.Transactional;


@Service
public class ItemService {

    private final ItemRepository itemRepository;
    private final UsuarioService usuarioService;
    private final FileStorageService fileStorageService;

    @Value("${DEFAULT_USER_PHOTO:https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg}")
    private String defaultUserPhoto;

    // Constructor


    public ItemService(ItemRepository itemRepository, UsuarioService usuarioService, FileStorageService fileStorageService) {
        this.itemRepository = itemRepository;
        this.usuarioService = usuarioService;
        this.fileStorageService = fileStorageService;
    }

    // CREATE

    // ####################
    // Metodos Internos (BACKEND)
    // ####################

    public Item buscarPorId(Long id){
        return itemRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Item não encontrado com o ID: " + id));
    }


    // ####################
    // METODOS EXTERNOS (FRONTEND)
    // ####################

   @Transactional
    public ItemResponseDTO cadastrarNovoItem(String emailUsp, ItemCadastrarNovoDTO dto, MultipartFile imagem, StatusItem status){

        if(status == StatusItem.recuperado) {
            throw new RegraDeNegocioException("Itens já recuperados não podem ser cadastrados");
        }

        // 1. Encontra usuario no BD
        Usuario usr = usuarioService.buscarPorEmailUSP(emailUsp); // Exception ja lancada no service

        String imgURL = "/sem-foto.svg";
        if (imagem != null && !imagem.isEmpty()) {
            imgURL = fileStorageService.salvarArquivo(imagem);
        }

        Item item = dto.toItem();

        item.setStatus(status);
        item.setUsuario(usr);
        item.setFoto(imgURL);
        if (item.getCampus() == null) {
            item.setCampus(usr.getCampus());
        }

        itemRepository.save(item);

        return ItemResponseDTO.fromItem(item);
    }

    // READ

    public Page<ItemResponseDTO> buscaTodosPorNome(String nome, Campus campus, Pageable pageable){
        Page<Item> page = campus != null
                ? itemRepository.findByNomeContainingIgnoreCaseAndCampus(nome, campus, pageable)
                : itemRepository.findByNomeContainingIgnoreCase(nome, pageable);
        return page.map(ItemResponseDTO::fromItem);
    }

    public Page<ItemResponseDTO> buscaTodosPorNome(String nome, Pageable pageable){
        return buscaTodosPorNome(nome, null, pageable);
    }

    public Page<ItemResponseDTO> buscarPorCampus(Campus campus, Pageable pageable){
        return itemRepository.findByCampusAndStatusNotOrderByDataRegistroDesc(campus, StatusItem.recuperado, pageable)
                .map(ItemResponseDTO::fromItem);
    }

    public Page<ItemResponseDTO> listarItensRecentes(Pageable pageable) {
        return itemRepository.findByStatusNotOrderByDataRegistroDesc(StatusItem.recuperado, pageable)
                .map(ItemResponseDTO::fromItem);
    }

    public Page<ItemResponseDTO> buscaTodosPorUsuario(String emailUsp, Pageable pageable){
        Usuario usr = usuarioService.buscarPorEmailUSP(emailUsp);
        return itemRepository.findByUsuario(usr, pageable)
                .map(ItemResponseDTO::fromItem);
    }

    public Page<ItemResponseDTO> buscaMaisRecentesPorStatus(StatusItem status, Pageable pageble){
        return itemRepository.findByStatusOrderByDataOcorrenciaDesc(status, pageble)
                .map(ItemResponseDTO::fromItem);
    }

    public Page<ItemResponseDTO> buscarPorLocal(String local, Pageable pageable){
        return itemRepository.findByLocalContainingIgnoreCase(local, pageable)
                .map(ItemResponseDTO::fromItem);
    }

    // UPDATE

    @Transactional
    public ItemResponseDTO atualizarItem(Long idItem, String emailUspLogado, ItemExistenteAtualizarDTO dto){

        // 1. Busca item cadastrado
        Item item = itemRepository.findById(idItem)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Item não encontrado."));

        // 2. Apenas o dono pode editar o item
        if (!item.getUsuario().getEmailUsp().equals(emailUspLogado)) {
            throw new AcessoNegadoException("Você não tem permissão para editar este item.");
        }

        // 3. Atualiza apenas os campos que o frontend enviou (ignora os nulos)
        if (dto.nome() != null && !dto.nome().isBlank()) {
            item.setNome(dto.nome());
        }

        if (dto.local() != null) {
            item.setLocal(dto.local());
        }

        if (dto.status() != null) {
            item.setStatus(dto.status());
        }

        if (dto.descricao() != null) {
            item.setDescricao(dto.descricao());
        }

        if (dto.tipo() != null && !dto.tipo().isBlank()) {
            item.setTipo(dto.tipo());
        }

        if (dto.dataOcorrencia() != null) {
            item.setDataOcorrencia(dto.dataOcorrencia());
        }

        if (dto.campus() != null) {
            item.setCampus(dto.campus());
        }

        // Salvamento é automático, por conta da anotação
        // @Transactional
        // 4. Devolve o DTO de leitura formatado e blindado
        return ItemResponseDTO.fromItem(item);

    }

    @Transactional
    public ItemResponseDTO atualizarFotoItem(Long idItem, String emailUspLogado, MultipartFile novaImagem) {

        // 1. Busca o item no banco
        Item item = itemRepository.findById(idItem)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Item não encontrado."));

        // Apenas o dono pode alterar a foto
        if (!item.getUsuario().getEmailUsp().equals(emailUspLogado)) {
            throw new AcessoNegadoException("Você não tem permissão para alterar a foto deste item.");
        }

        // 3. Valida se a imagem realmente foi enviada e não está vazia
        if (novaImagem == null || novaImagem.isEmpty()) {
            throw new RegraDeNegocioException("O arquivo da nova foto é obrigatório.");
        }

        // 4. Faz o upload da nova imagem
        String novaUrlFoto = fileStorageService.salvarArquivo(novaImagem);

        fileStorageService.apagarArquivo(item.getFoto());

        // 5. Substitui a URL na entidade e salva
        item.setFoto(novaUrlFoto);

        // 6. Devolve o item formatado em DTO para a tela já atualizar a foto em tempo real
        return ItemResponseDTO.fromItem(item);
    }

    @Transactional
    public void excluirItem(Long idItem, String emailUspLogado) {

        // 1. Busca o item no banco
        Item item = itemRepository.findById(idItem)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Item não encontrado."));

        // 2. Apenas o dono pode excluir o item
        if (!item.getUsuario().getEmailUsp().equals(emailUspLogado)) {
            throw new AcessoNegadoException("Você não tem permissão para excluir este item.");
        }

        // 3. Exclui o item do banco de dados
        itemRepository.delete(item);

        fileStorageService.apagarArquivo(item.getFoto());
    }

}